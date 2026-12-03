// 일방통행(Oneway) 제어 상태 및 비즈니스 로직을 관리하는 Composable
import { ref, computed, type Ref } from "vue";

interface OnewayOptions {
  scenarioId: Ref<string | undefined>;
  currentEventId: Ref<string | null>;
  edgeLayerRef: Ref<any>;
  setEdgeClickCallback: (cb: (edgeGeo: any) => void) => void;
  clearEdgeClickCallback: () => void;
  loadOneways: (eventId: string) => Promise<any>;
}

interface OnewayLink {
  linkId: string;
  lanes: number;
}

const config = useRuntimeConfig();
const API_ONEWAYS_BASE_URL = config.public.API_ONEWAYS_BASE_URL;

export function useOneway(options: OnewayOptions) {
  const {
    scenarioId,
    currentEventId,
    edgeLayerRef,
    setEdgeClickCallback,
    clearEdgeClickCallback,
    loadOneways,
  } = options;

  const isOnewayMode = ref(false);
  const onewaySelectedLinkIds = ref<Set<string>>(new Set());
  const onewayPairLinks = ref<Set<string>>(new Set());

  let onewayReverseIndex: Map<
    string,
    { linkId: string; fNode: string; tNode: string }
  > | null = null;

  const onewaySelectedCount = computed(() => onewaySelectedLinkIds.value.size);
  const onewayReverseCount = computed(() => onewayPairLinks.value.size);

  function toggleOnewayMode() {
    if (isOnewayMode.value) {
      exitOnewayMode();
    } else {
      enterOnewayMode();
    }
  }

  async function enterOnewayMode() {
    isOnewayMode.value = true;
    setEdgeClickCallback(handleOnewayEdgeClick);
    resetOnewaySelections();
    const oneway = await loadOneways("11");

    if (oneway?.selectedLinks?.length) {
      onewaySelectedLinkIds.value = toOnewayLinkIdSet(oneway.selectedLinks);
      if (oneway.pairs) {
        onewayPairLinks.value = toOnewayLinkIdSet(oneway.pairs);
      }
    }

    buildReverseLinkIndex();
    rebuildOnewayPairs();
    applyOnewaySelections();
  }

  function exitOnewayMode() {
    isOnewayMode.value = false;
    clearEdgeClickCallback();
  }

  async function completeOnewayMode() {
    const selectedLinks = toOnewayLinkEntries(onewaySelectedLinkIds.value);
    const pairList = toOnewayLinkEntries(onewayPairLinks.value);
    console.log("[일방통행] 선택된 링크 목록:", selectedLinks);
    console.log("[일방통행] 반대방향 페어:", pairList);

    try {
      console.log({
        scenarioId: scenarioId.value,
        eventId: currentEventId.value,
      });
      const result = await $fetch(
        `${API_ONEWAYS_BASE_URL}/${scenarioId.value}`,
        {
          method: "POST",
          body: {
            selectedLinks,
            pairs: pairList,
            scenarioId: scenarioId.value,
            eventId: currentEventId.value,
          },
        },
      );
      console.log("[일방통행] 저장 완료:", result);
    } catch (err) {
      console.error("[일방통행] 저장 실패:", err);
    }

    isOnewayMode.value = false;
    clearEdgeClickCallback();
  }

  /**
   * 링크가 클릭되면
   * @param param0
   * @returns
   */
  function handleOnewayEdgeClick({ target, domEvent, props, edge }: any) {
    const linkId = props?.LINK_ID;
    if (!linkId) return;
    // if (domEvent?.ctrlKey) {
    //   removeOnewaySelection(linkId, edge);
    // }

    if (onewaySelectedLinkIds.value.has(linkId)) {
      removeOnewaySelection(linkId, edge);
    } else {
      addOnewaySelection(linkId, edge);
    }
  }

  function addOnewaySelection(linkId: string, edge: any) {
    const newSet = new Set(onewaySelectedLinkIds.value);
    newSet.add(linkId);
    onewaySelectedLinkIds.value = newSet;
    edge.updateSymbol({ lineColor: "#22d3ee", lineWidth: 6, textName: "⬅️" });

    const props = edge.getProperties();
    const reverse = findReverseLink(props.F_NODE, props.T_NODE);
    if (reverse) {
      const pairSet = new Set(onewayPairLinks.value);
      pairSet.add(reverse.linkId);
      onewayPairLinks.value = pairSet;
    }
  }

  function removeOnewaySelection(linkId: string, edge: any) {
    const newSet = new Set(onewaySelectedLinkIds.value);
    newSet.delete(linkId);
    onewaySelectedLinkIds.value = newSet;
    edge.updateSymbol({ lineColor: "gray", lineWidth: 3, textName: null });

    const props = edge.getProperties();
    const reverse = findReverseLink(props.F_NODE, props.T_NODE);
    if (reverse) {
      const pairSet = new Set(onewayPairLinks.value);
      pairSet.delete(reverse.linkId);
      onewayPairLinks.value = pairSet;
    }
  }

  function resetOnewaySelections() {
    if (!edgeLayerRef.value) return;
    const geometries = edgeLayerRef.value?.getGeometries() || [];
    geometries.forEach((geo: any) => {
      const linkId = geo.getProperties()?.LINK_ID;
      if (linkId && onewaySelectedLinkIds.value.has(linkId)) {
        geo.updateSymbol({ lineColor: "gray", lineWidth: 3, textName: null });
      }
    });
    onewayPairLinks.value = new Set();
  }

  function applyOnewaySelections() {
    if (!edgeLayerRef.value) return;
    const geometries = edgeLayerRef.value?.getGeometries() || [];
    geometries.forEach((geo: any) => {
      const linkId = geo.getProperties()?.LINK_ID;
      if (linkId && onewaySelectedLinkIds.value.has(linkId)) {
        geo.updateSymbol({
          lineColor: "#22d3ee",
          lineWidth: 6,
          textName: "⬅️",
        });
      }
    });
  }

  function buildReverseLinkIndex() {
    onewayReverseIndex = new Map();
    if (!edgeLayerRef.value) return;
    const geometries = edgeLayerRef.value.getGeometries() || [];
    geometries.forEach((geo: any) => {
      const p = geo.getProperties();
      if (p?.F_NODE && p?.T_NODE) {
        onewayReverseIndex!.set(`${p.F_NODE}|${p.T_NODE}`, {
          linkId: p.LINK_ID,
          fNode: p.F_NODE,
          tNode: p.T_NODE,
        });
      }
    });
  }

  function findReverseLink(fNode: string, tNode: string) {
    return onewayReverseIndex?.get(`${tNode}|${fNode}`) || null;
  }

  function toOnewayLinkIdSet(links: unknown): Set<string> {
    if (Array.isArray(links)) {
      return new Set(
        links.flatMap((link) => {
          if (typeof link === "string") return [link];
          if (link && typeof link === "object" && "linkId" in link) {
            return typeof link.linkId === "string" ? [link.linkId] : [];
          }
          return [];
        }),
      );
    }

    if (links && typeof links === "object") {
      const linkIds = Object.values(links).flatMap((pair: any) =>
        typeof pair?.linkId === "string" ? [pair.linkId] : [],
      );
      return new Set(linkIds);
    }

    return new Set();
  }

  function toOnewayLinkEntries(linkIds: Set<string>): OnewayLink[] {
    const lanesByLinkId = new Map<string, number>();
    const geometries = edgeLayerRef.value?.getGeometries() || [];

    geometries.forEach((geo: any) => {
      const props = geo.getProperties();
      if (typeof props?.LINK_ID === "string") {
        const lanes = Number(props.LANES);
        lanesByLinkId.set(props.LINK_ID, Number.isFinite(lanes) && lanes > 0 ? lanes : 1);
      }
    });

    return Array.from(linkIds, (linkId) => ({
      linkId,
      lanes: lanesByLinkId.get(linkId) ?? 1,
    }));
  }

  function rebuildOnewayPairs() {
    if (!edgeLayerRef.value) return;
    const pairs = new Set<string>();
    const geometries = edgeLayerRef.value.getGeometries() || [];
    geometries.forEach((geo: any) => {
      const p = geo.getProperties();
      const linkId = p?.LINK_ID;
      if (linkId && onewaySelectedLinkIds.value.has(linkId)) {
        const reverse = findReverseLink(p.F_NODE, p.T_NODE);
        if (reverse) {
          pairs.add(reverse.linkId);
        }
      }
    });
    onewayPairLinks.value = pairs;
  }

  return {
    isOnewayMode,
    onewaySelectedLinkIds,
    onewayPairLinks,
    onewaySelectedCount,
    onewayReverseCount,
    toggleOnewayMode,
    enterOnewayMode,
    exitOnewayMode,
    completeOnewayMode,
    resetOnewaySelections,
    applyOnewaySelections,
    toOnewayLinkIdSet,
  };
}
