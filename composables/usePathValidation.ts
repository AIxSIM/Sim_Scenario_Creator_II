import * as maptalks from "maptalks";
import { ref } from "vue";

// ─── 타입 정의 ────────────────────────────────────────────────────────────────

/** BFS 경로 탐색 결과의 각 스텝 */
interface PathStep {
  nodeId: string;
  linkId: string; // 이 노드에 도달하는 데 사용한 링크
}

/** 교차로 연결성 검증 결과 */
export interface NodeValidationResult {
  nodeId: string;
  incomingLinkId: string;
  outgoingLinkId: string;
  hasConnection: boolean; // true = 갈 수 있음, false = 커넥션 없음
}

/** 전체 경로 검증 결과 */
export interface PathValidationResult {
  found: boolean;
  pathEdgeIds: string[]; // 경로상의 링크 ID 목록
  pathNodeIds: string[]; // 경로상의 노드 ID 목록
  nodeResults: NodeValidationResult[]; // 각 중간 교차로 검증 결과
  brokenNodeIds: string[]; // 커넥션 없어서 막힌 교차로 ID 목록
}

// ─── 유틸: 에지 그래프 구축 ────────────────────────────────────────────────

/**
 * maptalks geometry에서 안전하게 [lng, lat] 좌표 배열을 추출합니다.
 * - Coordinate[] (일반 LineString)
 * - Coordinate[][] (MultiLineString, Z좌표 포함 등 중첩 구조)
 * 두 경우 모두 처리합니다.
 */
function extractFlatCoords(geo: any): [number, number][] | null {
  try {
    const raw = geo.getCoordinates();
    if (!raw || raw.length === 0) return null;

    const first = raw[0];

    let flat: any[];
    if (Array.isArray(first)) {
      // Coordinate[][] → 첫 번째 세그먼트 사용 (MultiLineString 등)
      flat = first;
    } else {
      // Coordinate[] → 일반 LineString
      flat = raw;
    }

    const coords: [number, number][] = flat
      .filter(
        (c: any) =>
          c != null && typeof c.x === "number" && typeof c.y === "number",
      )
      .map((c: any) => [c.x, c.y] as [number, number]);

    return coords.length >= 2 ? coords : null;
  } catch {
    return null;
  }
}

interface EdgeInfo {
  linkId: string;
  fNode: string;
  tNode: string;
}

function buildAdjacencyGraph(edgeGeometries: any[]): Map<string, EdgeInfo[]> {
  const graph = new Map<string, EdgeInfo[]>();
  edgeGeometries.forEach((geo: any) => {
    const props = geo.getProperties();
    const fNode = props.F_NODE;
    const tNode = props.T_NODE;
    const linkId = props.LINK_ID;
    if (!fNode || !tNode || !linkId) return;

    if (!graph.has(fNode)) graph.set(fNode, []);
    graph.get(fNode)!.push({ linkId, fNode, tNode });
  });
  return graph;
}

// ─── BFS 경로 탐색 ────────────────────────────────────────────────────────

/**
 * BFS로 start → end 경로를 탐색합니다.
 * 반환값: 각 노드 도달 시 사용한 링크 ID와 노드 ID의 배열 (순서대로)
 */
function bfsPath(
  graph: Map<string, EdgeInfo[]>,
  startNodeId: string,
  endNodeId: string,
): PathStep[] | null {
  if (startNodeId === endNodeId) return [];

  // 방문 기록: nodeId → 이전 스텝 (역추적용)
  const visited = new Map<
    string,
    { prevNodeId: string; linkId: string } | null
  >();
  visited.set(startNodeId, null);
  const queue: string[] = [startNodeId];

  while (queue.length > 0) {
    const currentNode = queue.shift()!;
    const neighbors = graph.get(currentNode) || [];

    for (const edge of neighbors) {
      if (!visited.has(edge.tNode)) {
        visited.set(edge.tNode, {
          prevNodeId: currentNode,
          linkId: edge.linkId,
        });
        if (edge.tNode === endNodeId) {
          // 역추적으로 경로 복원
          return reconstructPath(visited, startNodeId, endNodeId);
        }
        queue.push(edge.tNode);
      }
    }
  }
  return null; // 경로 없음
}

/** 방문 맵에서 경로를 역추적하여 재구성합니다. */
function reconstructPath(
  visited: Map<string, { prevNodeId: string; linkId: string } | null>,
  startNodeId: string,
  endNodeId: string,
): PathStep[] {
  const steps: PathStep[] = [];
  let current = endNodeId;

  while (current !== startNodeId) {
    const prev = visited.get(current);
    if (!prev) break;
    steps.unshift({ nodeId: current, linkId: prev.linkId });
    current = prev.prevNodeId;
  }

  // 시작 노드도 추가 (링크는 없음)
  steps.unshift({ nodeId: startNodeId, linkId: "" });
  return steps;
}

// ─── composable 본체 ──────────────────────────────────────────────────────

export const usePathValidation = () => {
  // 선택된 노드
  const startNodeGeo = ref<any>(null);
  const endNodeGeo = ref<any>(null);

  // 모드 상태
  const isValidationMode = ref(false);
  const isSearching = ref(false);

  // 검증 결과
  const validationResult = ref<PathValidationResult | null>(null);

  // 시각화 레이어
  const validationLayer = ref<maptalks.VectorLayer | null>(null);

  // ─── 레이어 관리 ────────────────────────────────────────────────────────

  function ensureLayer(map: maptalks.Map) {
    if (!validationLayer.value || !map.getLayer("path_validation")) {
      validationLayer.value = new maptalks.VectorLayer("path_validation", [])
        .addTo(map)
        .bringToFront();
    }
  }

  function clearValidationLayer() {
    validationLayer.value?.clear();
    validationResult.value = null;
  }

  // ─── 노드 선택 관리 ────────────────────────────────────────────────────

  function setStartNode(nodeGeo: any) {
    startNodeGeo.value = nodeGeo;
  }

  function setEndNode(nodeGeo: any) {
    endNodeGeo.value = nodeGeo;
  }

  function clearSelection() {
    startNodeGeo.value = null;
    endNodeGeo.value = null;
    clearValidationLayer();
  }

  // ─── 선택 노드 시각화 ──────────────────────────────────────────────────

  function highlightSelectedNodes(map: maptalks.Map | undefined) {
    if (!map) return;
    ensureLayer(map);
    // 기존 선택 마커만 제거
    const geos = validationLayer.value?.getGeometries() || [];
    geos
      .filter((g: any) => g.getProperties()?.type === "selected_node")
      .forEach((g: any) => validationLayer.value?.removeGeometry(g));

    if (startNodeGeo.value) {
      // Coordinate 객체를 [lng, lat] 배열로 직렬화하여 독립적인 좌표 생성
      const c = startNodeGeo.value.getCoordinates();
      const coord: [number, number] = [c.x, c.y];
      const marker = new maptalks.Marker(coord, {
        symbol: {
          markerType: "ellipse",
          markerWidth: 24,
          markerHeight: 24,
          markerFill: "#6366f1",
          markerFillOpacity: 0.9,
          markerLineColor: "#818cf8",
          markerLineWidth: 3,
          textName: "S",
          textFill: "#ffffff",
          textSize: 11,
          textWeight: "bold",
        },
        properties: { type: "selected_node", role: "start" },
      });
      validationLayer.value?.addGeometry(marker);
    }

    if (endNodeGeo.value) {
      const c = endNodeGeo.value.getCoordinates();
      const coord: [number, number] = [c.x, c.y];
      const marker = new maptalks.Marker(coord, {
        symbol: {
          markerType: "ellipse",
          markerWidth: 24,
          markerHeight: 24,
          markerFill: "#10b981",
          markerFillOpacity: 0.9,
          markerLineColor: "#34d399",
          markerLineWidth: 3,
          textName: "E",
          textFill: "#ffffff",
          textSize: 11,
          textWeight: "bold",
        },
        properties: { type: "selected_node", role: "end" },
      });
      validationLayer.value?.addGeometry(marker);
    }
  }

  // ─── 경로 및 검증 결과 시각화 ──────────────────────────────────────────

  function visualizeResult(
    map: maptalks.Map,
    result: PathValidationResult,
    edgeGeometries: any[],
    nodeGeometries: any[],
  ) {
    ensureLayer(map);
    // 결과 시각화 이전 기존 결과물 제거 (선택 마커는 보존)
    const geos = validationLayer.value?.getGeometries() || [];
    geos
      .filter((g: any) => g.getProperties()?.type !== "selected_node")
      .forEach((g: any) => validationLayer.value?.removeGeometry(g));

    // 경로 링크 강조 (인디고 색상)
    const pathEdgeSet = new Set(result.pathEdgeIds);
    edgeGeometries.forEach((geo: any) => {
      const props = geo.getProperties();
      if (!pathEdgeSet.has(props.LINK_ID)) return;

      // 중첩/Z좌표 포함 등 다양한 구조를 안전하게 처리
      const coords = extractFlatCoords(geo);
      if (!coords) return;

      const line = new maptalks.LineString(coords, {
        symbol: {
          lineColor: "#6366f1",
          lineWidth: 6,
          lineOpacity: 0.85,
        } as any,
        properties: { type: "path_edge", linkId: props.LINK_ID },
      } as any);
      validationLayer.value?.addGeometry(line);
    });

    // 경로상의 중간 노드 결과 마커
    const brokenSet = new Set(result.brokenNodeIds);
    const startId = startNodeGeo.value?.getProperties()?.NODE_ID;
    const endId = endNodeGeo.value?.getProperties()?.NODE_ID;

    result.nodeResults.forEach((nr) => {
      if (nr.nodeId === startId || nr.nodeId === endId) return;

      // 해당 nodeId의 좌표 찾기
      const nodeGeo = nodeGeometries.find(
        (g: any) => g.getProperties()?.NODE_ID === nr.nodeId,
      );
      if (!nodeGeo) return;

      // Coordinate 객체를 [lng, lat] 배열로 직렬화
      const rawCoord = nodeGeo.getCoordinates();
      const coord: [number, number] = [rawCoord.x, rawCoord.y];
      const isBroken = !nr.hasConnection;

      const marker = new maptalks.Marker(coord, {
        symbol: {
          markerType: "ellipse",
          markerWidth: 20,
          markerHeight: 20,
          markerFill: isBroken ? "#f43f5e" : "#10b981",
          markerFillOpacity: 0.9,
          markerLineColor: isBroken ? "#fb7185" : "#34d399",
          markerLineWidth: 3,
          textName: isBroken ? "✗" : "✓",
          textFill: "#ffffff",
          textSize: 10,
          textWeight: "bold",
        },
        properties: {
          type: "path_node",
          nodeId: nr.nodeId,
          hasConnection: nr.hasConnection,
          incomingLinkId: nr.incomingLinkId,
          outgoingLinkId: nr.outgoingLinkId,
        },
      });

      // 마우스 오버 시 툴팁
      const tooltipHtml = `
        <div style="padding:8px 12px;background:rgba(15,23,42,0.95);border:1px solid ${isBroken ? "rgba(244,63,94,0.5)" : "rgba(16,185,129,0.5)"};border-radius:8px;color:#fff;font-size:12px;font-family:monospace;min-width:180px;">
          <div style="font-weight:bold;color:${isBroken ? "#f43f5e" : "#10b981"};margin-bottom:4px;">
            ${isBroken ? "❌ 커넥션 없음" : "✅ 커넥션 있음"}
          </div>
          <div style="color:#94a3b8;font-size:10px;">Node: <span style="color:#e2e8f0">${nr.nodeId}</span></div>
          <div style="color:#94a3b8;font-size:10px;">From: <span style="color:#e2e8f0">${nr.incomingLinkId}</span></div>
          <div style="color:#94a3b8;font-size:10px;">To: <span style="color:#e2e8f0">${nr.outgoingLinkId}</span></div>
        </div>
      `;

      const tooltip = new (maptalks.ui as any).ToolTip(tooltipHtml, {
        showTimeout: 100,
        dx: 15,
        dy: -10,
      });
      tooltip.addTo(marker);

      validationLayer.value?.addGeometry(marker);
    });
  }

  // ─── 핵심 검증 로직 ────────────────────────────────────────────────────

  /**
   * 두 노드 사이의 경로를 탐색하고, 각 교차로의 커넥션 존재 여부를 검증합니다.
   */
  async function runValidation(
    map: maptalks.Map,
    edgeGeometries: any[],
    nodeGeometries: any[],
    projectId: string,
  ): Promise<PathValidationResult> {
    if (!startNodeGeo.value || !endNodeGeo.value) {
      throw new Error("시작 노드와 종료 노드를 선택해주세요.");
    }

    const startId: string = startNodeGeo.value.getProperties().NODE_ID;
    const endId: string = endNodeGeo.value.getProperties().NODE_ID;

    // ① 인접 그래프 구축
    const graph = buildAdjacencyGraph(edgeGeometries);

    // ② BFS로 경로 탐색
    const pathSteps = bfsPath(graph, startId, endId);

    if (!pathSteps || pathSteps.length === 0) {
      const result: PathValidationResult = {
        found: false,
        pathEdgeIds: [],
        pathNodeIds: [],
        nodeResults: [],
        brokenNodeIds: [],
      };
      validationResult.value = result;
      return result;
    }

    const pathEdgeIds = pathSteps.filter((s) => s.linkId).map((s) => s.linkId);
    const pathNodeIds = pathSteps.map((s) => s.nodeId);

    // ③ 각 중간 노드에서 커넥션 검증
    const nodeResults: NodeValidationResult[] = [];
    const brokenNodeIds: string[] = [];

    // 중간 노드만 검사 (시작/종료 제외)
    for (let i = 1; i < pathSteps.length - 1; i++) {
      const step = pathSteps[i];
      const incomingLinkId = pathSteps[i].linkId; // 이 노드에 들어온 링크
      const outgoingLinkId = pathSteps[i + 1].linkId; // 이 노드에서 나가는 링크

      if (!incomingLinkId || !outgoingLinkId) continue;

      // API에서 해당 노드의 커넥션 목록 조회
      let connections: any[] = [];
      try {
        connections = await $fetch<any[]>(`/api/connections/${step.nodeId}`, {
          query: { projectId },
        });
      } catch (err) {
        console.warn(`[패스검증] 노드 ${step.nodeId} 커넥션 조회 실패:`, err);
      }

      // 해당 incoming → outgoing 커넥션이 있는지 확인
      const hasConnection = connections.some(
        (conn) => conn.from === incomingLinkId && conn.to === outgoingLinkId,
      );

      nodeResults.push({
        nodeId: step.nodeId,
        incomingLinkId,
        outgoingLinkId,
        hasConnection,
      });

      if (!hasConnection) {
        brokenNodeIds.push(step.nodeId);
      }
    }

    const result: PathValidationResult = {
      found: true,
      pathEdgeIds,
      pathNodeIds,
      nodeResults,
      brokenNodeIds,
    };

    validationResult.value = result;
    visualizeResult(map, result, edgeGeometries, nodeGeometries);
    return result;
  }

  // ─── 모드 토글 ─────────────────────────────────────────────────────────

  function toggleValidationMode(map?: maptalks.Map) {
    isValidationMode.value = !isValidationMode.value;
    if (!isValidationMode.value) {
      // 모드 종료 시 초기화
      clearSelection();
      if (map) {
        const layer = map.getLayer("path_validation");
        if (layer) map.removeLayer(layer);
        validationLayer.value = null;
      }
    }
  }

  /** 컴포넌트 unmount 시 레이어 참조 초기화 */
  function cleanup() {
    validationLayer.value = null;
    startNodeGeo.value = null;
    endNodeGeo.value = null;
    isValidationMode.value = false;
    validationResult.value = null;
  }

  return {
    // 상태
    isValidationMode,
    isSearching,
    startNodeGeo,
    endNodeGeo,
    validationResult,

    // 액션
    toggleValidationMode,
    setStartNode,
    setEndNode,
    clearSelection,
    runValidation,
    highlightSelectedNodes,
    clearValidationLayer,
    cleanup,
  };
};
