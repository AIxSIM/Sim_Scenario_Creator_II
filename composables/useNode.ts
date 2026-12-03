// 교차로(노드) 데이터와 맵 인터랙션을 관리하는 Composable
import * as maptalks from "maptalks";
import { readonly, ref, type Ref } from "vue";
import { useToast } from "primevue/usetoast";

import { useSignalStore } from "~/store/signal";
import { useContextStore } from "~/store/context";

// ─── Module-level state (singletons) ────────────────────────────────
// useEdge imports these directly for cross-composable interop
export const nodeLayer = ref<maptalks.VectorLayer | null>(null);
export const isAddingNode = ref(false);
export const selectedNodes = ref<maptalks.Marker[]>([]);

const nodeClickCallback = ref<((nodeGeo: any) => void) | null>(null);
const selectedMapNode = ref<any>(null);
const selectedNodePosition = ref<{ x: number; y: number } | null>(null);

// ─── Shared deps injected by useEdge ─────────────────────────────────
let _map: Ref<maptalks.Map | undefined>;
let _edgeLayer: Ref<maptalks.VectorLayer | null>;
let _isAddingLink: Ref<boolean>;
let _currentProjectId: Ref<string | null>;
let _currentEventId: Ref<string | null>;
let _toast: ReturnType<typeof useToast> | null = null;

let _addNewLink: ((from: maptalks.Marker, to: maptalks.Marker) => void) | null =
  null;
let _showLaneDebug: ((node: any, edges: any[]) => void) | null = null;

export interface NodeDeps {
  map: Ref<maptalks.Map | undefined>;
  edgeLayer: Ref<maptalks.VectorLayer | null>;
  isAddingLink: Ref<boolean>;
  // currentProjectId: Ref<string | null>;
  // currentEventId: Ref<string | null>;
  addNewLink: (from: maptalks.Marker, to: maptalks.Marker) => void;
  showLaneDebug: (node: any, edges: any[]) => void;
}

export function setNodeDeps(deps: NodeDeps) {
  _map = deps.map;
  _edgeLayer = deps.edgeLayer;
  _isAddingLink = deps.isAddingLink;
  // _currentProjectId = deps.currentProjectId;
  // _currentEventId = deps.currentEventId;
  _addNewLink = deps.addNewLink;
  _showLaneDebug = deps.showLaneDebug;
}

// ─── Node mapper ────────────────────────────────────────────────────
export const nodeMapper = (node: any) => {
  const signalStore = useSignalStore();

  node.on("click", async (e: any) => {
    const { target, domEvent } = e;

    if (domEvent?.altKey) {
      await editNodeSignalAndConnections(target);
      return;
    }

    if (_isAddingLink?.value) {
      if (selectedNodes.value.includes(target)) {
        return;
      }
      selectedNodes.value.push(target);
      target.updateSymbol({ markerFill: "blue" });

      if (selectedNodes.value.length === 2) {
        const [fromNode, toNode] = selectedNodes.value;
        _addNewLink?.(fromNode, toNode);

        selectedNodes.value.forEach((n: any) => {
          n.updateSymbol({ markerFill: "#ff0000" });
        });
        selectedNodes.value = [];
      }
      return;
    }

    // 외부 콜백이 등록된 경우 (연결성 검증 모드 등) 위임
    if (nodeClickCallback.value) {
      nodeClickCallback.value(target);
      return;
    }

    domEvent.preventDefault();
    domEvent.stopPropagation();
    selectedMapNode.value = target;
    selectedNodePosition.value = {
      x: domEvent.clientX,
      y: domEvent.clientY,
    };
  });

  node.on("contextmenu", (e: any) => {
    const { target, domEvent } = e;
    if (!domEvent) return;
    domEvent.preventDefault();
    domEvent.stopPropagation();
    selectedMapNode.value = target;
    selectedNodePosition.value = {
      x: domEvent.clientX,
      y: domEvent.clientY,
    };
  });

  const isNewNode = !!node.properties.isProjectNode;
  const isUpdated = !!node.properties.IS_UPDATED;
  const isModifiedOnly = isUpdated;

  let baseFill: string, baseLineColor: string;
  let hoverFill: string, hoverLineColor: string;

  if (isNewNode) {
    baseFill = "#3289bf";
    baseLineColor = "#818cf8";
    hoverFill = "#818cf8";
    hoverLineColor = "#a5b4fc";
  } else {
    baseFill = node.properties.IS_TL ? "cyan" : "#64748b";
    baseLineColor = "#475569";
    hoverFill = "#94a3b8";
    hoverLineColor = "#64748b";
  }

  node.updateSymbol({
    markerType: "ellipse",
    markerFill: baseFill,

    markerLineColor: baseLineColor,
    markerLineWidth: 2,
    // markerFillOpacity: 0.9,
    textWeight: "bold",
    textFill: "#00BFFF",
    textSize: 14,
    textDy: -2,
    textName: isModifiedOnly ? "📌" : undefined,
    markerWidth: {
      stops: [
        [5, 8],
        [10, 16],
        [15, 20],
        [18, 64],
      ],
    },

    markerHeight: {
      stops: [
        [5, 8],
        [10, 16],
        [15, 20],
        [18, 64],
      ],
    },
  });

  if (node.properties.IS_TL) {
    // node.updateSymbol({
    //   markerFill: "cyan",
    //   markerLineColor: baseLineColor,
    // });
  }

  node.on("mouseover", (e: any) => {
    if (_map?.value) _map.value.setCursor("pointer");
    node.updateSymbol({
      markerFill: "#fbbf24",
      markerLineColor: "#f59e0b",
    });
  });

  node.on("mouseout", (e: any) => {
    if (_map?.value) _map.value.setCursor("default");
    node.updateSymbol({
      markerFill: baseFill,
      markerLineColor: baseLineColor,
    });
  });
};

// ─── Actions ────────────────────────────────────────────────────────

/**
 * 신호&커넥션 편집: 지도를 노드 위치로 줌인하고 연결된 엣지/신호 정보를 표시한다.
 * Alt+Click 또는 컨텍스트 메뉴에서 호출된다.
 */
async function editNodeSignalAndConnections(target: any) {
  if (!_currentEventId.value) {
    _toast?.add({
      severity: "warn",
      summary: "알림",
      detail: "Event 선택하세요",
      life: 3000,
      group: "br",
    });
    return;
  }
  if (!_edgeLayer?.value) return;
  if (_map?.value) {
    _edgeLayer.value.hide();
    _map.value.animateTo(
      {
        center: target.getCoordinates(),
        zoom: 19,
      },
      {},
      async function (frame: any) {
        if (frame.state.playState === "finished") {
          _edgeLayer.value?.show();

          const allEdges = _edgeLayer.value?.getGeometries() || [];
          const nodeId = target.getProperties()?.NODE_ID;
          if (nodeId) {
            const connectedEdges = allEdges.filter((edge: any) => {
              const props = edge.getProperties();
              return props.F_NODE === nodeId || props.T_NODE === nodeId;
            });

            console.log("connected edges:");
            console.log(connectedEdges);
            connectedEdges.forEach((edge) => {
              console.log(
                edge.properties.LINK_ID,
                edge.properties.F_NODE,
                edge.properties.T_NODE,
              );
            });

            const plainNode = {
              NODE_ID: nodeId,
              properties: target.getProperties(),
              coordinates: target.getCoordinates(),
            };
            const signalStore = useSignalStore();
            signalStore.setSelectedSignalNode(plainNode);
            _showLaneDebug?.(target, connectedEdges);
            // Fetch saved signal phases
            try {
              const { mapId, projectId, envId } = signalStore;
              const savedSignal: any = await $fetch(`/api/signals/${nodeId}`, {
                query: {
                  mapId,
                  projectId,
                  envId,
                  scenarioId: _currentProjectId.value,
                  eventId: _currentEventId.value,
                },
              });
              if (savedSignal && savedSignal.phases) {
                signalStore.setSavedPhases(savedSignal.phases);
              } else {
                console.log(
                  "No saved signal found, using defaults managed by component.",
                );
              }
            } catch (err) {
              console.warn("Failed to fetch saved signal phases:", err);
            }
          }
        }
      },
    );
  }
}

function toggleAddNodeMode() {
  isAddingNode.value = !isAddingNode.value;
  if (isAddingNode.value && _isAddingLink) _isAddingLink.value = false; // Disable link mode if node mode starts
  console.log(`Add node mode is now: ${isAddingNode.value}`);
}

/**
 * 지도상에 새로운 노드(교차로)를 추가한다.
 */
async function addNewNode(coordinate: any) {
  if (!nodeLayer.value) return;
  const nodeId = `N${Date.now()}`;
  const newNode = new maptalks.Marker(coordinate, {
    properties: {
      NODE_ID: nodeId,
      newLink: true,
      IS_USER_ADDED: true,
      IS_UPDATED: true,
      isProjectNode: true,
      IS_TL: true,
    },
  });

  nodeMapper(newNode);
  nodeLayer.value.addGeometry(newNode);

  // Persist to nodes.json
  if (_currentProjectId?.value) {
    try {
      await $fetch("/api/nodes", {
        method: "POST",
        body: {
          projectId: _currentProjectId.value,
          scenarioId: _currentProjectId.value,
          eventId: _currentEventId.value,
          node: {
            type: "Feature",
            properties: newNode.getProperties(),
            geometry: {
              type: "Point",
              coordinates: [coordinate.x, coordinate.y],
            },
          },
        },
      });
      console.log(`Node ${nodeId} saved successfully.`);
    } catch (err) {
      console.error("Failed to save node:", err);
    }
  }

  return newNode;
}

async function deleteNode(node: maptalks.Marker) {
  const props = node.getProperties();
  if (!props) return;
  const nodeId = props.NODE_ID;

  if (props.isProjectNode) {
    if (_currentProjectId?.value) {
      try {
        console.log(typeof _currentProjectId.value);

        await $fetch(`/api/nodes/${nodeId}`, {
          method: "DELETE",
          query: { projectId: _currentProjectId.value },
          body: {
            scenarioId: _currentProjectId.value,
            eventId: _currentEventId.value,
          },
        });
        console.log(`Node ${nodeId} deleted from project file.`);
      } catch (err) {
        console.error("Failed to delete node from project file:", err);
      }
    }
  }

  setTimeout(() => {
    if (nodeLayer.value) {
      nodeLayer.value
        .filter((g: any) => g.properties.NODE_ID === nodeId)
        .forEach((g: any) => g.remove());
    }
    console.log(`Node ${nodeId} removed from map.`);
  }, 5);
}

function closeSelectedNode() {
  selectedMapNode.value = null;
  selectedNodePosition.value = null;
}

async function editSelectedNode() {
  if (selectedMapNode.value) {
    await editNodeSignalAndConnections(selectedMapNode.value);
  }
  closeSelectedNode();
}

async function deleteSelectedNode() {
  if (!_currentEventId.value) {
    _toast?.add({
      severity: "warn",
      summary: "알림",
      detail: "Event 선택하세요",
      life: 3000,
      group: "br",
    });
    return;
  }

  if (selectedMapNode.value) {
    const node = selectedMapNode.value;
    closeSelectedNode();
    await deleteNode(node);
  }
}

function setNodeClickCallback(cb: (nodeGeo: any) => void) {
  nodeClickCallback.value = cb;
}

function clearNodeClickCallback() {
  nodeClickCallback.value = null;
}

function cleanupNode() {
  nodeLayer.value = null;
  isAddingNode.value = false;
  selectedNodes.value = [];
  nodeClickCallback.value = null;
  closeSelectedNode();
}

export const useNode = () => {
  const contextStore = useContextStore();
  const toast = useToast();

  const { scenarioId, eventId } = storeToRefs(contextStore);

  _currentProjectId = scenarioId;
  _currentEventId = eventId;
  _toast = toast;

  return {
    nodeLayer,
    isAddingNode: readonly(isAddingNode),
    selectedNodes,
    nodeMapper,
    toggleAddNodeMode,
    addNewNode,
    deleteNode,
    setNodeClickCallback,
    clearNodeClickCallback,
    cleanupNode,
    selectedMapNode: readonly(selectedMapNode),
    selectedNodePosition: readonly(selectedNodePosition),
    editSelectedNode,
    deleteSelectedNode,
    closeSelectedNode,
  };
};
