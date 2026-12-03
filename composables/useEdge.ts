import * as maptalks from "maptalks";
import { bearing, destination } from "@turf/turf";
import { readonly, ref } from "vue";
import { useToast } from "primevue/usetoast";
import { storeToRefs } from "pinia";
import {
  setNodeDeps,
  nodeLayer,
  isAddingNode,
  selectedNodes,
  nodeMapper,
} from "./useNode";
import {
  edgeLayer,
  laneDebugLayer,
  safeDisposeGeometry,
  useEdgeLayer,
} from "./useEdgeLayer";
import { useEdgeAccessControl } from "./useEdgeAccessControl";
import { useEdgeSelection } from "./useEdgeSelection";
import { useSignalConnections } from "./useSignalConnections";
import { useEdgeVisualState } from "./useEdgeVisualState";
import { useSignalStore } from "~/store/signal";
import { useContextStore } from "~/store/context";

function getEdgeTooltipPosition() {
  if (!map.value) {
    return null;
  }

  const size = map.value.getSize();
  const topCenterPoint = new maptalks.Point(size.width / 2, 24);
  return map.value.containerPointToCoordinate(topCenterPoint);
}

function getLineWidthAtZoom(lineWidth: any, zoom: number) {
  if (typeof lineWidth === "number") return lineWidth;

  const stops = lineWidth?.stops;
  if (!Array.isArray(stops) || !stops.length) return 3;

  const sortedStops = [...stops].sort((a, b) => a[0] - b[0]);
  if (zoom <= sortedStops[0][0]) return sortedStops[0][1];

  const lastStop = sortedStops[sortedStops.length - 1];
  if (zoom >= lastStop[0]) return lastStop[1];

  const nextIndex = sortedStops.findIndex(([stopZoom]) => stopZoom > zoom);
  const [startZoom, startWidth] = sortedStops[nextIndex - 1];
  const [endZoom, endWidth] = sortedStops[nextIndex];
  const ratio = (zoom - startZoom) / (endZoom - startZoom);
  return startWidth + (endWidth - startWidth) * ratio;
}

const isAddingLink = ref(false);
const isRoadControlMode = ref(false);

const edgeClickCallback = ref<((edgeGeo: any) => void) | null>(null);

const { map } = useMap();

const config = useRuntimeConfig();
const API_ONEWAYS_BASE_URL = config.public.API_ONEWAYS_BASE_URL;
const API_UTURNS_BASE_URL = "/api/uturns";
const API_EDGES_BASE_URL = config.public.API_EDGES_BASE_URL;

export const useEdge = (isActiveExclusiveMode = () => false) => {
  const { $log } = useNuxtApp();
  const signalStore = useSignalStore();
  const contextStore = useContextStore();
  const toast = useToast();
  const { scenarioId: currentScenarioId, eventId: currentEventId } =
    storeToRefs(contextStore);

  const {
    selectedSignalNode,
    currentConnections,
    showLaneDebug,
    showEdgeLaneDebug,
    refreshEdgeLaneDebug,
    clearEdgeLaneDebug,
    setSelectedSignalNode,
    getCurrentConnections,
    deleteAllConnections,
    autoGenerateConnections,
    generateAutoSignals,
    clearSignalSelection,
    setCurrentDebugEdge,
    cleanupSignalConnections,
  } = useSignalConnections({
    map,
    edgeLayer,
    laneDebugLayer,
    currentScenarioId,
    currentEventId,
    signalStore,
  });

  // useNode가 의존하는 ref들을 주입한다
  setNodeDeps({
    map,
    edgeLayer,
    isAddingLink,
    addNewLink,
    showLaneDebug,
  });

  const {
    applyEdgeVisualState,
    markOnewayEdges,
    markUturnEdges,
    updateBlockedEdges,
    hideBlockedEdges,
    updateEdgeProperty,
    removeUpdatedEdgeFlag,
  } = useEdgeVisualState({ edgeLayer });
  const uturnPreviewLinkIds = ref<Set<string> | null>(null);

  function setUturnPreviewLinkIds(linkIds: string[] | null) {
    uturnPreviewLinkIds.value = linkIds
      ? new Set(linkIds.map(String))
      : null;

    if (uturnPreviewLinkIds.value) {
      markUturnEdges(Array.from(uturnPreviewLinkIds.value));
    }
  }

  const { refreshEdgeStates, toggleBlockedEdge } = useEdgeAccessControl({
    currentScenarioId,
    currentEventId,
    edgeLayer,
    applyEdgeVisualState,
    updateBlockedEdges,
    refreshOnewayEdges: updateOnewayEdges,
    refreshUturnEdges: updateUturnEdges,
  });

  const {
    selectedEdge,
    selectedEdgePosition,
    selectEdge,
    editSelectedEdge,
    closeSelectedEdge,
    deleteSelectedEdge,
    editEdgeLinkProperties,
    deleteLink,
  } = useEdgeSelection({
    map,
    edgeLayer,
    currentScenarioId,
    currentEventId,
    isAddingLink,
    signalStore,
    toast,
    safeDisposeGeometry,
    showEdgeLaneDebug,
    setCurrentDebugEdge,
  });

  const edgeMapper = (edge: any) => {
    edge.on("click", async (e: any) => {
      const { target, domEvent } = e;
      const props = target.getProperties();

      // 외부에서 주입한 edge 클릭 콜백 (예: 일방통행 모드)
      if (edgeClickCallback.value) {
        edgeClickCallback.value({ target, domEvent, props, edge });
        return;
      }
      // if (isActiveExclusiveMode()) return;

      if (props?.newLink && domEvent?.ctrlKey) {
        target.remove();
        return;
      }
      if (domEvent?.altKey) {
        editEdgeLinkProperties(target);
        return;
      }

      if (isRoadControlMode.value) {
        await toggleBlockedEdge(target, edge.properties.LINK_ID);
        return;
      }

      // const { target, domEvent } = e;
      if (!domEvent) return;
      domEvent.preventDefault();
      domEvent.stopPropagation();
      selectEdge(target, domEvent);
    });

    edge.on("contextmenu", (e: any) => {
      const { target, domEvent } = e;
      if (!domEvent) return;
      domEvent.preventDefault();
      domEvent.stopPropagation();
      selectEdge(target, domEvent);
    });

    edge.on("mouseover", (e: any) => {
      // if (isActiveExclusiveMode()) return;

      map?.value?.setCursor("pointer");
      edge.config({
        arrowStyle: "classic",
        arrowPlacement: "vertex-last",
      });
      // 일방통행 모드(edgeClickCallback 활성)에서는 selection 색상을 유지하도록
      // symbol 변경(노란색 hover)은 생략한다.
      if (edgeClickCallback.value) return;
      edge.updateSymbol({
        lineWidth: 8,
        lineOpacity: 1,
      });
      edge.bringToFront();
    });

    edge.on("mouseout", (e: any) => {
      edge.config({
        arrowStyle: null,
      });
      map?.value?.setCursor("default");
      // 일방통행 모드(edgeClickCallback 활성)에서는 selection 색상을 유지하도록
      // symbol 리셋은 생략한다.
      if (edgeClickCallback.value) return;
      applyEdgeVisualState(edge);
    });

    applyEdgeVisualState(edge);
  };

  const {
    visibleEdgeLayer,
    initEdgeLayer: initEdges,
    cleanupEdgeLayer,
  } = useEdgeLayer({
    currentScenarioId,
    currentEventId,
    edgeMapper,
    refreshEdgeStates,
    closeSelectedEdge,
  });

  function toggleAddLinkMode() {
    isAddingLink.value = !isAddingLink.value;
    if (isAddingLink.value) isAddingNode.value = false; // Disable node mode if link mode starts
    if (!isAddingLink.value) {
      selectedNodes.value.forEach((node) => {
        node.updateSymbol({ markerFill: "#ff0000" });
      });
      selectedNodes.value = [];
    }
    $log.info(`Add link mode is now: ${isAddingLink.value}`);
  }

  function toggleRoadControlMode() {
    isRoadControlMode.value = !isRoadControlMode.value;
    closeSelectedEdge();
  }

  /**
   * 일방통행 목록을 불러와서 포함된 링크들의 상태를 업데이트 한다.
   * @param eventId
   * @returns
   */
  async function updateOnewayEdges(eventId: string = "1") {
    if (!currentEventId.value) {
      return {
        selectedLinks: [],
        pairs: [],
      };
    }

    let onewaySettings: {
      selectedLinks: Array<{ linkId: string; lanes: number }>;
      pairs: Array<{ linkId: string; lanes: number }>;
    } | null = null;
    try {
      onewaySettings = await $fetch<any>(`${API_ONEWAYS_BASE_URL}/${eventId}`, {
        method: "GET",
        query: {
          scenarioId: currentScenarioId.value,
          eventId: currentEventId.value,
        },
      });
    } catch (error) {
      // oneway.json 이 없거나 읽을 수 없으면 무시
      console.warn(error);
      return;
    }

    markOnewayEdges(
      (onewaySettings?.selectedLinks || []).flatMap((link: any) =>
        typeof link === "string"
          ? [link]
          : typeof link?.linkId === "string"
            ? [link.linkId]
            : [],
      ),
    );
    return onewaySettings;
  }

  async function updateUturnEdges(eventId: string = "event-01") {
    if (!currentEventId.value) {
      markUturnEdges([]);
      return { selectedLinks: [] };
    }

    let uturnSettings: {
      selectedLinks: Array<{ linkId: string; lanes: number }>;
    } | null = null;

    try {
      uturnSettings = await $fetch<any>(`${API_UTURNS_BASE_URL}/${eventId}`, {
        method: "GET",
        query: {
          scenarioId: currentScenarioId.value,
          eventId: currentEventId.value,
        },
      });
    } catch (error) {
      console.warn(error);
      markUturnEdges(
        uturnPreviewLinkIds.value
          ? Array.from(uturnPreviewLinkIds.value)
          : [],
      );
      return { selectedLinks: [] };
    }

    const savedLinkIds = (uturnSettings?.selectedLinks || []).flatMap(
      (link: any) =>
        typeof link === "string"
          ? [link]
          : typeof link?.linkId === "string"
            ? [link.linkId]
            : [],
    );
    markUturnEdges(
      uturnPreviewLinkIds.value
        ? Array.from(uturnPreviewLinkIds.value)
        : savedLinkIds,
    );

    return uturnSettings;
  }

  async function addNewLink(
    fromNode: maptalks.Marker,
    toNode: maptalks.Marker,
  ) {
    if (!map.value || !edgeLayer.value) {
      $log.warn("Map or edge layer not initialized");
      return;
    }

    const fromNodeProps = fromNode.getProperties();
    const toNodeProps = toNode.getProperties();

    if (!fromNodeProps || !toNodeProps) {
      $log.error("Node properties are missing");
      return;
    }

    const fromNodeId = fromNodeProps.NODE_ID;
    const toNodeId = toNodeProps.NODE_ID;

    const fromCoord = fromNode.getCoordinates();
    const toCoord = toNode.getCoordinates();

    const fromPoint = [fromCoord.x, fromCoord.y];
    const toPoint = [toCoord.x, toCoord.y];

    const fromToBearing = bearing(fromPoint, toPoint);
    const offsetDistance = -6; // meters

    const units: any = {
      units: "meters",
    };

    // A -> B link offset
    const fromCoordOffset = destination(
      fromPoint,
      offsetDistance,
      fromToBearing - 90,
      units,
    ).geometry.coordinates;
    const toCoordOffset = destination(
      toPoint,
      offsetDistance,
      fromToBearing - 90,
      units,
    ).geometry.coordinates;

    // B -> A link offset
    const fromCoordOffset2 = destination(
      fromPoint,
      offsetDistance,
      fromToBearing + 90,
      units,
    ).geometry.coordinates;
    const toCoordOffset2 = destination(
      toPoint,
      offsetDistance,
      fromToBearing + 90,
      units,
    ).geometry.coordinates;

    const line1 = new maptalks.MultiLineString(
      [
        [
          // @ts-ignore
          new maptalks.Coordinate(fromCoordOffset),
          // @ts-ignore
          new maptalks.Coordinate(toCoordOffset),
        ],
      ],
      {
        arrowStyle: "classic",
        arrowPlacement: "vertex-last",
        properties: {
          LINK_ID: `L${Date.now()}`,
          F_NODE: fromNodeId,
          T_NODE: toNodeId,
          newLink: true,
          IS_USER_ADDED: true,
          LANES: 1,
        },
      },
    );

    const line2 = new maptalks.MultiLineString(
      [
        [
          // @ts-ignore
          new maptalks.Coordinate(toCoordOffset2),
          // @ts-ignore
          new maptalks.Coordinate(fromCoordOffset2),
        ],
      ],
      {
        arrowStyle: "classic",
        arrowPlacement: "vertex-last",
        properties: {
          LINK_ID: `L${Date.now() + 1}`,
          F_NODE: toNodeId,
          T_NODE: fromNodeId,
          newLink: true,
          IS_USER_ADDED: true,
          LANES: 1,
        },
        symbol: {
          lineColor: "#1bbc9b",
          lineWidth: 3,
        },
      },
    );

    line1.properties.LENGTH = line1.getLength();
    line2.properties.LENGTH = line2.getLength();

    edgeMapper(line1);
    edgeMapper(line2);

    edgeLayer.value?.addGeometry([line1, line2]);

    // Persist to edges.json
    if (currentScenarioId.value) {
      const saveEdge = async (l: maptalks.MultiLineString) => {
        try {
          const props = l.getProperties() || {};
          const { _original, ...cleanProps } = props as any;
          await $fetch(`${API_EDGES_BASE_URL}/${l.properties.LINK_ID}`, {
            method: "POST",
            body: {
              projectId: currentScenarioId.value,
              scenarioId: currentScenarioId.value,
              eventId: currentEventId.value,
              edge: {
                type: "Feature",
                properties: cleanProps,
                geometry: l.toGeoJSON().geometry,
              },
            },
          });
          $log.info(`Link ${l.properties.LINK_ID} saved successfully.`);
        } catch (err) {
          $log.error(`Failed to save link ${l.properties.LINK_ID}:`, err);
        }
      };

      await saveEdge(line1);
      saveEdge(line2);
    }
  }

  function getConnectedElements() {
    if (!edgeLayer.value || !nodeLayer.value) {
      $log.warn("Layers not initialized");
      return { nodes: null, links: null };
    }

    const allLinks = edgeLayer.value.getGeometries() as maptalks.LineString[];
    const allNodes = nodeLayer.value.getGeometries() as maptalks.Marker[];

    const newLinks = allLinks.filter((link) => {
      const props = link.getProperties();
      return link.getLayer() && props?.IS_USER_ADDED === true;
    });

    if (newLinks.length === 0) {
      return { nodes: null, links: null };
    }

    const nodesConnectedToNewLinks = new Set<string | number>();
    newLinks.forEach((link) => {
      const props = link.getProperties();
      if (props) {
        nodesConnectedToNewLinks.add(props.F_NODE);
        nodesConnectedToNewLinks.add(props.T_NODE);
      }
    });

    const finalLinks = allLinks.filter((link) => {
      const props = link.getProperties() || {};
      return (
        link.getLayer() &&
        (nodesConnectedToNewLinks.has(props.F_NODE) ||
          nodesConnectedToNewLinks.has(props.T_NODE))
      );
    });

    const finalNodeIds = new Set<string | number>();
    newLinks.forEach((link) => {
      const props = link.getProperties() || {};
      finalNodeIds.add(props.F_NODE);
      finalNodeIds.add(props.T_NODE);
    });

    const finalNodes = allNodes.filter((node) => {
      const props = node.getProperties() || {};
      return finalNodeIds.has(props.NODE_ID);
    });

    return {
      nodes: finalNodes.map((n) => n.toGeoJSON()),
      links: finalLinks.map((l) => l.toGeoJSON()),
    };
  }

  function removeUpdatedFlag(type: "edge" | "node", id: string) {
    if (type === "edge") {
      removeUpdatedEdgeFlag(id);
    } else if (type === "node" && nodeLayer.value) {
      const node = nodeLayer.value
        .getGeometries()
        .find((g: any) => g.getProperties()?.NODE_ID === id);
      if (node) {
        const props = node.getProperties();
        if (props) {
          delete props.IS_UPDATED;
          node.setProperties(props);
          nodeMapper(node); // Re-apply default node symbol logic
        }
      }
    }
  }

  /**
   * edge 클릭 시 외부에서 주입한 콜백을 등록합니다.
   * (ex: 일방통행 모드에서 링크 선택/해제)
   */
  function setEdgeClickCallback(cb: (edgeGeo: any) => void) {
    edgeClickCallback.value = cb;
  }

  /** edge 클릭 콜백 해제 */
  function clearEdgeClickCallback() {
    edgeClickCallback.value = null;
  }

  /**
   * 컴포넌트 unmount 시 모듈 레벨 상태를 초기화합니다.
   * 재진입 시 stale 레이어 참조로 인한 렌더링 버그를 방지합니다.
   */
  function cleanup() {
    cleanupEdgeLayer();
    cleanupSignalConnections();
    closeSelectedEdge();
    isAddingLink.value = false;
    isRoadControlMode.value = false;
    currentScenarioId.value = null;
    $log.info("[useEdge] 상태 초기화 완료");
  }

  return {
    // currentConnections,
    isAddingLink: readonly(isAddingLink),
    isRoadControlMode: readonly(isRoadControlMode),
    visible: visibleEdgeLayer,
    selectedSignalNode,
    selectedEdge,
    selectedEdgePosition,
    initEdgeLayer: initEdges,
    setEdgeLayerMap: () => {},
    updateIncomingEdges: updateBlockedEdges,
    hideBlockedEdges,
    addNewLink,
    deleteLink,
    toggleAddLinkMode,
    toggleRoadControlMode,
    getConnectedElements,
    setSelectedSignalNode,
    getCurrentConnections,
    showEdgeLaneDebug,
    clearEdgeLaneDebug,
    refreshEdgeLaneDebug,
    deleteAllConnections,
    autoGenerateConnections,
    generateAutoSignals,
    clearSignalSelection,
    updateEdgeProperty,
    removeUpdatedFlag,
    cleanupEdge: cleanup,
    setEdgeClickCallback,
    clearEdgeClickCallback,
    loadOneways: updateOnewayEdges,
    loadUturns: updateUturnEdges,
    markUturnEdges,
    setUturnPreviewLinkIds,
    editSelectedEdge,
    deleteSelectedEdge,
    closeSelectedEdge,
  };
};
