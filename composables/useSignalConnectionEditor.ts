// 신호 커넥터 생성과 편집 상태를 담당하는 composable
import * as maptalks from "maptalks";
import {
  getClockwiseSortKey,
  calculateAngleDifference,
} from "~/connection_generator/utils";
import { generateConnections } from "~/connection_generator";
import { generateSignals } from "~/signal_generator";
import { watch, type Ref } from "vue";
import type { useSignalStore } from "~/store/signal";

type CreateConnectorParams = {
  control: any;
  from: string;
  to: string;
  fromLane: number;
  toLane: number;
  tl?: string;
  start: any;
  end: any;
  linkIndex: number;
  initialChar: string;
  defaultOpacity?: number;
  phaseCycle?: "gr" | "gry";
};

type LoadExistingConnectionsParams = {
  nodeId: string;
  control: any;
  existingConnections: any[];
  laneCache: Map<string, Map<number, any>>;
};

type AddManualConnectionParams = {
  nodeId: string;
  control: any;
  from: string;
  to: string;
  fromLane: number;
  toLane: number;
  start: any;
  end: any;
};

type UseSignalConnectionEditorOptions = {
  map: Ref<maptalks.Map | undefined>;
  edgeLayer: Ref<any>;
  laneDebugLayer: Ref<any>;
  signalStore: ReturnType<typeof useSignalStore>;
};

export const useSignalConnectionEditor = ({
  map,
  edgeLayer,
  laneDebugLayer,
  signalStore,
}: UseSignalConnectionEditorOptions) => {
  function getConnectorGeometries() {
    if (!laneDebugLayer.value) return [];

    return laneDebugLayer.value.getGeometries().filter((geo: any) => {
      if (!geo || !geo.getLayer()) return false;
      return geo.getProperties()?.isConnection === true;
    });
  }

  function getConnectorColor(char: string) {
    const c = char?.toLowerCase();
    if (c === "g") return "#2ecc71";
    if (c === "r") return "#e74c3c";
    return "#95a5a6";
  }

  function updateConnectorSymbols() {
    const connectors = getConnectorGeometries();
    const phases = signalStore.savedPhases;
    const currentPhaseIdx = signalStore.selectedPhaseIndex;
    const phaseStr = phases[currentPhaseIdx]?.state || "";

    connectors.forEach((conn: any) => {
      const idx = conn.getProperties().linkIndex;
      if (idx === undefined) return;

      conn.updateSymbol({
        lineColor: getConnectorColor(phaseStr[idx] || "r"),
      });
    });
  }

  function highlightConnector(index: number | null) {
    const connectors = getConnectorGeometries();
    const phases = signalStore.savedPhases;
    const currentPhaseIdx = signalStore.selectedPhaseIndex;
    const phaseStr = phases[currentPhaseIdx]?.state || "";

    connectors.forEach((conn: any) => {
      const idx = conn.getProperties().linkIndex;
      if (idx === undefined) return;

      if (index === null || idx !== index) {
        conn.updateSymbol({
          lineColor: getConnectorColor(phaseStr[idx] || "r"),
          lineWidth: 4,
          lineOpacity: 0.9,
        });
        return;
      }

      conn.updateSymbol({
        // lineColor: "#f1c40f",
        lineWidth: 8,
        lineOpacity: 1,
      });
      conn.bringToFront();
    });
  }

  watch(
    () => [signalStore.selectedPhaseIndex, signalStore.savedPhases],
    () => {
      updateConnectorSymbols();
    },
    { deep: true },
  );

  watch(
    () => signalStore.highlightedConnectorIndex,
    (newVal) => {
      highlightConnector(newVal);
    },
  );

  function getCurrentConnections() {
    const connectors = getConnectorGeometries().sort((a: any, b: any) => {
      const idxA = a.getProperties().linkIndex || 0;
      const idxB = b.getProperties().linkIndex || 0;
      return idxA - idxB;
    });

    return connectors.map((connector: any) => {
      const props = connector.getProperties();
      return {
        from: props.from,
        to: props.to,
        fromLane: Number(props.fromLane),
        toLane: Number(props.toLane),
        tl: props.tl,
        linkIndex: props.linkIndex,
      };
    });
  }

  function setCurrentConnectionsFromLayer() {
    signalStore.setCurrentConnections(getCurrentConnections());
  }

  function toggleConnectorPhase(index: number, phaseCycle: "gr" | "gry") {
    const phaseIdx = signalStore.selectedPhaseIndex;
    let currentPhases = signalStore.savedPhases.map((p: any) => ({ ...p }));
    const allConnsCount = getCurrentConnections().length;

    if (currentPhases.length === 0) {
      currentPhases = Array.from({ length: 4 }, () => ({
        state: "r".repeat(allConnsCount),
        offset: 0,
        duration: 90,
      }));
    }

    let phaseObj = currentPhases[phaseIdx] || {
      state: "r".repeat(allConnsCount),
      offset: 0,
      duration: 90,
    };
    let phaseStr = phaseObj.state;
    const currentChar = (phaseStr[index] || "r").toLowerCase();
    let nextChar = "g";

    if (phaseCycle === "gry") {
      if (currentChar === "g") nextChar = "r";
      else if (currentChar === "r") nextChar = "y";
      else if (currentChar === "y") nextChar = "g";
    } else {
      if (currentChar === "g") nextChar = "r";
    }

    phaseStr =
      phaseStr.substring(0, index) + nextChar + phaseStr.substring(index + 1);
    currentPhases[phaseIdx] = { ...phaseObj, state: phaseStr };
    signalStore.setSavedPhases(currentPhases);
    updateConnectorSymbols();
  }

  function deleteConnector(target: any, index: number) {
    const newPhases = signalStore.savedPhases.map((p: any) => ({
      ...p,
      state: p.state.slice(0, index) + p.state.slice(index + 1),
    }));

    signalStore.setSavedPhases(newPhases);
    laneDebugLayer.value?.removeGeometry(target);
    recalculateLinkIndex();
    setCurrentConnectionsFromLayer();
  }

  function bindConnectorEvents(
    connector: any,
    phaseCycle: "gr" | "gry",
    defaultOpacity: number,
  ) {
    connector.on("mouseover", (e: any) => {
      e.target.updateSymbol({ lineOpacity: 1, lineWidth: 8 });
      if (map.value) map.value.setCursor("pointer");
      e.target.bringToFront();
      const props = e.target.getProperties();
      signalStore.highlightedConnectorIndex = props?.linkIndex ?? null;
    });

    connector.on("mouseout", (e: any) => {
      e.target.updateSymbol({ lineOpacity: defaultOpacity, lineWidth: 4 });
      if (map.value) map.value.setCursor("default");
      signalStore.highlightedConnectorIndex = null;
    });

    connector.on("click", (e: any) => {
      const clickedProps = e.target.getProperties();
      const index = clickedProps.linkIndex;
      if (index === undefined) return;

      if (e.domEvent.ctrlKey) {
        deleteConnector(e.target, index);
        return;
      }

      if (signalStore.signalEditingEnabled) toggleConnectorPhase(index, phaseCycle);
    });
  }

  function createConnector({
    control,
    from,
    to,
    fromLane,
    toLane,
    tl,
    start,
    end,
    linkIndex,
    initialChar,
    defaultOpacity = 0.9,
    phaseCycle = "gr",
  }: CreateConnectorParams) {
    const connector = new maptalks.QuadBezierCurve([start, control, end], {
      arrowStyle: "classic",
      arrowPlacement: "vertex-last",
      symbol: {
        lineColor: getConnectorColor(initialChar),
        lineWidth: 4,
        lineLinejoin: "round",
        lineOpacity: defaultOpacity,
      },
    });

    connector.setProperties({
      isConnection: true,
      from,
      to,
      fromLane,
      toLane,
      tl,
      linkIndex,
    });

    bindConnectorEvents(connector, phaseCycle, defaultOpacity);

    return connector;
  }

  function appendPhaseForNewConnection() {
    let currentSavedObj = signalStore.savedPhases;

    if (currentSavedObj.length === 0) {
      currentSavedObj = Array.from({ length: 4 }, () => ({
        state: "",
        offset: 0,
        duration: 90,
      }));
    }

    const updatedSavedPhases = currentSavedObj.map((p: any, idx: number) => ({
      ...p,
      state: p.state + (idx === signalStore.selectedPhaseIndex ? "g" : "r"),
    }));

    signalStore.setSavedPhases(updatedSavedPhases);
  }

  function addManualConnection({
    nodeId,
    control,
    from,
    to,
    fromLane,
    toLane,
    start,
    end,
  }: AddManualConnectionParams) {
    const curPhase = signalStore.savedPhases[signalStore.selectedPhaseIndex];
    const initialChar =
      (curPhase?.state || "")[getCurrentConnections().length] || "g";

    const connector = createConnector({
      control,
      from,
      to,
      fromLane,
      toLane,
      tl: signalStore.signalEditingEnabled ? nodeId : undefined,
      start,
      end,
      linkIndex: getCurrentConnections().length,
      initialChar,
    });

    laneDebugLayer.value?.addGeometry(connector);
    if (signalStore.signalEditingEnabled) appendPhaseForNewConnection();
    recalculateLinkIndex();
    setCurrentConnectionsFromLayer();
  }

  function loadExistingConnections({
    nodeId,
    control,
    existingConnections,
    laneCache,
  }: LoadExistingConnectionsParams) {
    existingConnections.forEach((conn, index) => {
      const startPoint = laneCache.get(conn.from)?.get(parseInt(conn.fromLane));
      const endPoint = laneCache.get(conn.to)?.get(parseInt(conn.toLane));

      if (!startPoint || !endPoint) return;

      const curPhase = signalStore.savedPhases[signalStore.selectedPhaseIndex];
      const initialChar = (curPhase?.state || "")[index] || "r";

      const connector = createConnector({
        control,
        from: conn.from,
        to: conn.to,
        fromLane: parseInt(conn.fromLane),
        toLane: parseInt(conn.toLane),
        tl: conn.tl,
        start: startPoint,
        end: endPoint,
        linkIndex: index,
        initialChar,
        defaultOpacity: 0.7,
      });

      laneDebugLayer.value?.addGeometry(connector);
    });
  }

  function recalculateLinkIndex() {
    if (!laneDebugLayer.value) return;

    const allGeometries = laneDebugLayer.value.getGeometries();
    const connectors = getConnectorGeometries();
    if (connectors.length === 0) return;

    const incomingEdgeSortKeyMap = new Map<string, number>();

    allGeometries.forEach((geo: any) => {
      if (!geo || !geo.getLayer()) return;
      const props = geo.getProperties();
      if (props && props.direction === "in" && props.edgeId) {
        if (!incomingEdgeSortKeyMap.has(props.edgeId)) {
          const coords = geo.getCoordinates();
          if (coords && coords.length >= 2) {
            const turfCoords: number[][] = coords.map((c: any) => [c.x, c.y]);
            incomingEdgeSortKeyMap.set(
              props.edgeId,
              getClockwiseSortKey([...turfCoords].reverse()),
            );
          }
        }
      }
    });

    function getTurnOrder(fromEdgeId: string, toEdgeId: string): number {
      const inLaneGeo = allGeometries.find((geo: any) => {
        if (!geo || !geo.getLayer()) return false;
        const p = geo.getProperties();
        return p && p.direction === "in" && p.edgeId === fromEdgeId;
      }) as any;

      const outLaneGeo = allGeometries.find((geo: any) => {
        if (!geo || !geo.getLayer()) return false;
        const p = geo.getProperties();
        return p && p.direction === "out" && p.edgeId === toEdgeId;
      }) as any;

      if (!inLaneGeo || !outLaneGeo) return 5;

      const inCoords: any[] = inLaneGeo.getCoordinates();
      const outCoords: any[] = outLaneGeo.getCoordinates();
      if (
        !inCoords ||
        inCoords.length < 2 ||
        !outCoords ||
        outCoords.length < 2
      ) {
        return 5;
      }

      const inTurf: number[][] = inCoords.map((c: any) => [c.x, c.y]);
      const outTurf: number[][] = outCoords.map((c: any) => [c.x, c.y]);
      const flowInAngle = Math.atan2(
        inTurf[0][1] - inTurf[1][1],
        inTurf[0][0] - inTurf[1][0],
      );
      const flowOutAngle = Math.atan2(
        outTurf[1][1] - outTurf[0][1],
        outTurf[1][0] - outTurf[0][0],
      );
      const diffDeg = calculateAngleDifference(flowInAngle, flowOutAngle);

      if (Math.abs(diffDeg) > 150) return 4;
      if (diffDeg >= -35 && diffDeg <= 35) return 2;
      if (diffDeg > 35) return 3;
      return 1;
    }

    const connectorByOldIndex = new Map<number, any>();
    connectors.forEach((conn: any) => {
      const props = conn.getProperties();
      if (props.linkIndex !== undefined) {
        connectorByOldIndex.set(props.linkIndex, conn);
      }
    });

    const sorted = connectors.slice().sort((a: any, b: any) => {
      const ap = a.getProperties();
      const bp = b.getProperties();
      const aSortKey = incomingEdgeSortKeyMap.get(ap.from) ?? 999;
      const bSortKey = incomingEdgeSortKeyMap.get(bp.from) ?? 999;
      if (aSortKey !== bSortKey) return aSortKey - bSortKey;

      const aFromLane =
        typeof ap.fromLane === "number"
          ? ap.fromLane
          : parseInt(ap.fromLane, 10);
      const bFromLane =
        typeof bp.fromLane === "number"
          ? bp.fromLane
          : parseInt(bp.fromLane, 10);
      if (aFromLane !== bFromLane) return aFromLane - bFromLane;

      return getTurnOrder(ap.from, ap.to) - getTurnOrder(bp.from, bp.to);
    });

    sorted.forEach((conn: any, newIdx: number) => {
      conn.setProperties({ ...conn.getProperties(), linkIndex: newIdx });
    });

    if (signalStore.savedPhases.length > 0) {
      const reMappedPhases = signalStore.savedPhases.map((phaseObj: any) => ({
        ...phaseObj,
        state: sorted
          .map((conn: any) => {
            let oldIdx = -1;
            connectorByOldIndex.forEach((c, idx) => {
              if (c === conn) oldIdx = idx;
            });
            if (oldIdx === -1 || oldIdx >= phaseObj.state.length) return "r";
            return phaseObj.state[oldIdx] || "r";
          })
          .join(""),
      }));

      signalStore.setSavedPhases(reMappedPhases);
    }

    updateConnectorSymbols();
  }

  function deleteAllConnections() {
    getConnectorGeometries().forEach((geo: any) => {
      laneDebugLayer.value?.removeGeometry(geo);
    });

    signalStore.setCurrentConnections([]);
    signalStore.setSavedPhases([]);
  }

  function cleanupConnectionEditor() {
    signalStore.highlightedConnectorIndex = null;
    signalStore.setCurrentConnections([]);
    signalStore.setSavedPhases([]);
    signalStore.setSelectedPhaseIndex(0);
  }

  function generateAutoSignals(node: any) {
    const nodeId = node.properties.NODE_ID;
    const conns = getCurrentConnections();

    if (conns.length === 0) {
      alert("커넥션이 없습니다. 먼저 커넥션을 생성해주세요.");
      return;
    }

    const features =
      edgeLayer.value?.getGeometries().map((g: any) => g.toGeoJSON()) || [];
    const linksGeoJson: any = {
      type: "FeatureCollection",
      features,
    };

    const result = generateSignals(conns, linksGeoJson, nodeId);
    if (result.phases.length === 0) {
      alert("신호를 생성할 수 없습니다. (진입 링크 수 부족 등)");
      return;
    }

    signalStore.setSavedPhases(
      result.phases.map((p: any) => ({
        state: p.state,
        offset: 0,
        duration: 90,
      })),
    );
  }

  function autoGenerateConnections(node: any) {
    if (!node || !edgeLayer.value || !laneDebugLayer.value) return;

    const nodeId = node.properties.NODE_ID;
    const control = node.coordinates;
    const features =
      edgeLayer.value?.getGeometries().map((g: any) => g.toGeoJSON()) || [];
    const linkGeoJson: any = {
      type: "FeatureCollection",
      features,
    };

    const connections = generateConnections(nodeId, linkGeoJson);
    if (!connections || connections.length === 0) {
      console.warn("생성된 커넥션이 없습니다.");
      return;
    }

    const laneGeos = laneDebugLayer.value
      .getGeometries()
      .filter((g: any) => !g.getProperties().isConnection);
    const laneCacheMap = new Map<string, Map<number, any>>();

    laneGeos.forEach((lg: any) => {
      const p = lg.getProperties();
      if (!laneCacheMap.has(p.edgeId)) laneCacheMap.set(p.edgeId, new Map());
      laneCacheMap.get(p.edgeId)?.set(p.laneIndex, lg.getCoordinates()[0]);
    });

    connections.forEach((conn: any, index: number) => {
      const start = laneCacheMap.get(conn.from)?.get(conn.fromLane);
      const end = laneCacheMap.get(conn.to)?.get(conn.toLane);
      if (!start || !end) return;

      const connector = createConnector({
        control,
        from: conn.from,
        to: conn.to,
        fromLane: conn.fromLane,
        toLane: conn.toLane,
        tl: signalStore.signalEditingEnabled ? nodeId : undefined,
        start,
        end,
        linkIndex: index,
        initialChar: "g",
        phaseCycle: "gry",
      });

      laneDebugLayer.value?.addGeometry(connector);
    });

    recalculateLinkIndex();
    const finalConns = getCurrentConnections();
    signalStore.setCurrentConnections(finalConns);
    if (signalStore.signalEditingEnabled) signalStore.setSavedPhases(
      Array.from({ length: 4 }, () => ({
        state: "r".repeat(finalConns.length),
        offset: 0,
        duration: 90,
      })),
    );
  }

  return {
    getCurrentConnections,
    addManualConnection,
    loadExistingConnections,
    deleteAllConnections,
    autoGenerateConnections,
    generateAutoSignals,
    cleanupConnectionEditor,
  };
};
