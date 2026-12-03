// 유턴 모드에서 선택 링크의 반대편 링크를 찾는 Composable
import { computed, ref, type Ref } from "vue";

interface UturnOptions {
  scenarioId: Ref<string | undefined>;
  currentEventId: Ref<string | null>;
  edgeLayerRef: Ref<any>;
  setEdgeClickCallback: (cb: (edgeGeo: any) => void) => void;
  clearEdgeClickCallback: () => void;
  loadUturns: (eventId?: string) => Promise<any>;
  setUturnPreviewLinkIds: (linkIds: string[] | null) => void;
}

export interface UturnLink {
  linkId: string;
  fNode: string;
  tNode: string;
  properties: Record<string, unknown>;
}

interface SavedUturnLink {
  linkId: string;
  lanes: number;
  targetLinkId: string;
  targetLanes: number;
}

const API_UTURNS_BASE_URL = "/api/uturns";

export function useUturn(options: UturnOptions) {
  const {
    scenarioId,
    currentEventId,
    edgeLayerRef,
    setEdgeClickCallback,
    clearEdgeClickCallback,
    loadUturns,
    setUturnPreviewLinkIds,
  } = options;

  const isUturnMode = ref(false);
  const selectedUturnLink = ref<UturnLink | null>(null);
  const oppositeUturnLink = ref<UturnLink | null>(null);
  const uturnSelectedLinkIds = ref<Set<string>>(new Set());
  const uturnSelectedCount = computed(() => uturnSelectedLinkIds.value.size);

  let reverseLinkIndex = new Map<string, UturnLink>();
  let savedLanesByLinkId = new Map<string, number>();
  let savedTargetsByLinkId = new Map<
    string,
    { targetLinkId: string; targetLanes: number }
  >();

  function toggleUturnMode() {
    if (isUturnMode.value) {
      exitUturnMode();
    } else {
      enterUturnMode();
    }
  }

  async function enterUturnMode() {
    isUturnMode.value = true;
    selectedUturnLink.value = null;
    oppositeUturnLink.value = null;
    buildReverseLinkIndex();

    const uturnSettings = await loadUturns(currentEventId.value || undefined);
    rememberSavedLinkMetadata(uturnSettings?.selectedLinks);
    uturnSelectedLinkIds.value = toUturnLinkIdSet(
      uturnSettings?.selectedLinks,
    );
    setUturnPreviewLinkIds(Array.from(uturnSelectedLinkIds.value));
    setEdgeClickCallback(handleUturnEdgeClick);
  }

  async function exitUturnMode() {
    isUturnMode.value = false;
    clearEdgeClickCallback();
    setUturnPreviewLinkIds(null);
    await loadUturns(currentEventId.value || undefined);
  }

  async function completeUturnMode() {
    const selectedLinks = toSavedUturnLinks(uturnSelectedLinkIds.value);

    try {
      await $fetch(`${API_UTURNS_BASE_URL}/${scenarioId.value}`, {
        method: "POST",
        body: {
          scenarioId: scenarioId.value,
          eventId: currentEventId.value,
          selectedLinks,
        },
      });
      rememberSavedLinkMetadata(selectedLinks);
      await exitUturnMode();
    } catch (error) {
      console.error("[유턴] 저장 실패:", error);
    }
  }

  function handleUturnEdgeClick({ props }: any) {
    const selectedLink = toUturnLink(props);
    if (!selectedLink) return;

    buildReverseLinkIndex();
    selectedUturnLink.value = selectedLink;
    oppositeUturnLink.value = findOppositeLink(
      selectedLink.fNode,
      selectedLink.tNode,
    );

    const selectedLinkIds = new Set(uturnSelectedLinkIds.value);
    if (selectedLinkIds.has(selectedLink.linkId)) {
      selectedLinkIds.delete(selectedLink.linkId);
    } else if (oppositeUturnLink.value) {
      selectedLinkIds.add(selectedLink.linkId);
      rememberLinkMetadata(selectedLink, oppositeUturnLink.value);
    } else {
      console.warn(
        "[유턴] 반대편 링크가 없어 유턴 설정에 추가하지 않았습니다.",
      );
      return;
    }
    uturnSelectedLinkIds.value = selectedLinkIds;

    setUturnPreviewLinkIds(Array.from(selectedLinkIds));

    console.log("[유턴] 선택 링크:", selectedUturnLink.value);
    console.log("[유턴] 설정 링크 목록:", Array.from(selectedLinkIds));
    if (oppositeUturnLink.value) {
      console.log("[유턴] 반대편 링크:", oppositeUturnLink.value);
    } else {
      console.warn("[유턴] 반대편 링크를 찾지 못했습니다.");
    }
  }

  function buildReverseLinkIndex() {
    reverseLinkIndex = new Map();
    const geometries = edgeLayerRef.value?.getGeometries() || [];

    geometries.forEach((geometry: any) => {
      const link = toUturnLink(geometry.getProperties());
      if (link) {
        reverseLinkIndex.set(`${link.fNode}|${link.tNode}`, link);
      }
    });
  }

  function findOppositeLink(fNode: string, tNode: string) {
    return reverseLinkIndex.get(`${tNode}|${fNode}`) || null;
  }

  function rememberLinkMetadata(link: UturnLink, target: UturnLink) {
    const lanes = Number(link.properties.LANES);
    const targetLanes = Number(target.properties.LANES);

    savedLanesByLinkId.set(
      link.linkId,
      Number.isFinite(lanes) && lanes > 0 ? lanes : 1,
    );
    savedTargetsByLinkId.set(link.linkId, {
      targetLinkId: target.linkId,
      targetLanes:
        Number.isFinite(targetLanes) && targetLanes > 0 ? targetLanes : 1,
    });
  }

  function toUturnLink(properties: any): UturnLink | null {
    if (
      properties?.LINK_ID == null ||
      properties?.F_NODE == null ||
      properties?.T_NODE == null
    ) {
      return null;
    }

    return {
      linkId: String(properties.LINK_ID),
      fNode: String(properties.F_NODE),
      tNode: String(properties.T_NODE),
      properties,
    };
  }

  function toUturnLinkIdSet(links: unknown): Set<string> {
    if (!Array.isArray(links)) return new Set();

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

  function rememberSavedLinkMetadata(links: unknown) {
    savedLanesByLinkId = new Map();
    savedTargetsByLinkId = new Map();
    if (!Array.isArray(links)) return;

    links.forEach((link) => {
      if (!link || typeof link !== "object" || !("linkId" in link)) return;

      const linkId = typeof link.linkId === "string" ? link.linkId : null;
      const lanes = "lanes" in link ? Number(link.lanes) : NaN;
      if (linkId && Number.isFinite(lanes) && lanes > 0) {
        savedLanesByLinkId.set(linkId, lanes);
      }

      const targetLinkId =
        "targetLinkId" in link && typeof link.targetLinkId === "string"
          ? link.targetLinkId
          : null;
      const targetLanes =
        "targetLanes" in link ? Number(link.targetLanes) : NaN;
      if (
        linkId &&
        targetLinkId &&
        Number.isFinite(targetLanes) &&
        targetLanes > 0
      ) {
        savedTargetsByLinkId.set(linkId, { targetLinkId, targetLanes });
      }
    });
  }

  function toSavedUturnLinks(linkIds: Set<string>): SavedUturnLink[] {
    buildReverseLinkIndex();
    const lanesByLinkId = new Map<string, number>();
    const linksById = new Map<string, UturnLink>();
    const geometries = edgeLayerRef.value?.getGeometries() || [];

    geometries.forEach((geometry: any) => {
      const props = geometry.getProperties();
      if (props?.LINK_ID == null) return;

      const link = toUturnLink(props);
      if (link) linksById.set(link.linkId, link);

      const lanes = Number(props.LANES);
      lanesByLinkId.set(
        String(props.LINK_ID),
        Number.isFinite(lanes) && lanes > 0 ? lanes : 1,
      );
    });

    return Array.from(linkIds).flatMap((linkId) => {
      const link = linksById.get(linkId);
      const target = link
        ? findOppositeLink(link.fNode, link.tNode)
        : null;
      const savedTarget = savedTargetsByLinkId.get(linkId);
      const targetLinkId = target?.linkId ?? savedTarget?.targetLinkId;
      const targetLanes = target
        ? lanesByLinkId.get(target.linkId) ?? 1
        : savedTarget?.targetLanes;

      if (!targetLinkId || !targetLanes) return [];

      return [
        {
          linkId,
          lanes:
            lanesByLinkId.get(linkId) ?? savedLanesByLinkId.get(linkId) ?? 1,
          targetLinkId,
          targetLanes,
        },
      ];
    });
  }

  return {
    isUturnMode,
    selectedUturnLink,
    oppositeUturnLink,
    uturnSelectedLinkIds,
    uturnSelectedCount,
    toggleUturnMode,
    exitUturnMode,
    completeUturnMode,
  };
}
