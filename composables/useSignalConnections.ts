// 지도 차선 디버그와 신호 커넥션 편집 상태를 담당하는 composable
import * as maptalks from "maptalks";
import { bearing, destination, lineOffset } from "@turf/turf";
import { readonly, ref, type Ref } from "vue";
import { storeToRefs } from "pinia";
import { useSignalConnectionEditor } from "./useSignalConnectionEditor";
import type { useSignalStore } from "~/store/signal";

type UseSignalConnectionsOptions = {
  map: Ref<maptalks.Map | undefined>;
  edgeLayer: Ref<any>;
  laneDebugLayer: Ref<any>;
  currentScenarioId: Ref<string | null | undefined>;
  currentEventId: Ref<string | null | undefined>;
  signalStore: ReturnType<typeof useSignalStore>;
};

export const useSignalConnections = ({
  map,
  edgeLayer,
  laneDebugLayer,
  currentScenarioId,
  currentEventId,
  signalStore,
}: UseSignalConnectionsOptions) => {
  const selectedLaneForConnection = ref<any>(null);
  const currentDebugEdge = ref<any>(null);
  const {
    getCurrentConnections,
    addManualConnection,
    loadExistingConnections,
    deleteAllConnections,
    autoGenerateConnections,
    generateAutoSignals,
    cleanupConnectionEditor,
  } = useSignalConnectionEditor({
    map,
    edgeLayer,
    laneDebugLayer,
    signalStore,
  });

  async function showLaneDebug(node: any, edges: any[]) {
    if (!laneDebugLayer.value) return;
    laneDebugLayer.value.clear();
    selectedLaneForConnection.value = null;

    const nodeId = node.getProperties().NODE_ID;

    let existingConnections: any[] = [];
    try {
      const { projectId } = signalStore;
      const result = await $fetch<{ connections: any[]; isTL: boolean }>(`/api/connections/${nodeId}`, {
        query: {
          projectId,
          scenarioId: currentScenarioId.value,
          eventId: currentEventId.value,
          includeMetadata: true,
        },
      });
      if (signalStore.selectedSignalNode?.NODE_ID !== nodeId) return;
      existingConnections = result.connections;
      signalStore.signalEditingEnabled = result.isTL;
      signalStore.setCurrentConnections(existingConnections);
    } catch (err) {
      console.warn("Failed to fetch existing connections:", err);
      signalStore.setCurrentConnections([]);
    }

    const laneCache = new Map<string, Map<number, any>>();

    edges.forEach((edge: any) => {
      const props = edge.getProperties();
      const lanes = props.LANES || 1;
      const isStartNode = props.F_NODE === nodeId;
      const coords_ = edge.getCoordinates();
      const coords = coords_[0];

      if (!coords || coords.length < 2) return;
      let p1, p2;
      if (isStartNode) {
        p1 = coords[0];
        p2 = coords[1];
      } else {
        p1 = coords[coords.length - 1];
        p2 = coords[coords.length - 2];
      }

      const pt1 = [p1.x, p1.y];
      const pt2 = [p2.x, p2.y];
      const rot = bearing(pt1, pt2);
      const gapDistance = 25;
      const vizLength = 30;

      const startPt = destination(pt1, gapDistance, rot, { units: "meters" });
      const endPt = destination(pt1, gapDistance + vizLength, rot, {
        units: "meters",
      });

      if (!startPt || !endPt) return;

      const segment: any = {
        type: "Feature",
        properties: {},
        geometry: {
          type: "LineString",
          coordinates: [
            startPt.geometry.coordinates,
            endPt.geometry.coordinates,
          ],
        },
      };

      const direction = isStartNode ? "out" : "in";
      console.log("lanes:", lanes);
      for (let laneIdx = 0; laneIdx < lanes; laneIdx++) {
        const offsetDist = ((lanes - 1) / 2 - laneIdx) * 6.0;

        try {
          const sideFactor = direction === "in" ? -1 : 1;
          const offsetLine: any = lineOffset(segment, sideFactor * offsetDist, {
            units: "meters",
          });

          if (
            !offsetLine ||
            !offsetLine.geometry ||
            !offsetLine.geometry.coordinates ||
            offsetLine.geometry.coordinates.length < 2
          ) {
            continue;
          }

          const hasNaN = offsetLine.geometry.coordinates.some(
            (coord: any) =>
              !Array.isArray(coord) || isNaN(coord[0]) || isNaN(coord[1]),
          );
          if (hasNaN) continue;

          const maptalksLine = maptalks.GeoJSON.toGeometry(offsetLine);
          if (!maptalksLine) continue;

          maptalksLine.setSymbol({
            lineColor: direction === "in" ? "#1890e0ff" : "#62686bff",
            lineWidth: 12,
            lineDasharray: [],
            textName: laneIdx + "",
            textSize: 14,
            textFill: "white",
          });

          const gatePoint = maptalksLine.getCoordinates()[0];
          maptalksLine.setProperties({
            direction,
            laneIndex: laneIdx,
            edgeId: props.LINK_ID,
            connectPoint: gatePoint,
          });

          if (!laneCache.has(props.LINK_ID)) {
            laneCache.set(props.LINK_ID, new Map());
          }
          laneCache.get(props.LINK_ID)?.set(laneIdx, gatePoint);

          maptalksLine.on("mouseover", (e: any) => {
            const lane = e.target;
            const lp = lane.getProperties();
            if (map.value) map.value.setCursor("pointer");

            lane.updateSymbol({ lineOpacity: 1, lineWidth: 12 });

            if (laneDebugLayer.value) {
              const allGeos = laneDebugLayer.value.getGeometries();
              allGeos.forEach((geo: any) => {
                const gp = geo.getProperties();
                if (
                  gp.isConnection &&
                  lp.direction === "in" &&
                  gp.from === lp.edgeId &&
                  gp.fromLane === lp.laneIndex
                ) {
                  geo.updateSymbol({ lineWidth: 8, lineOpacity: 1 });
                  geo.bringToFront();
                }
              });
            }
          });

          maptalksLine.on("mouseout", (e: any) => {
            const lane = e.target;
            const lp = lane.getProperties();
            if (map.value) map.value.setCursor("default");

            if (selectedLaneForConnection.value !== lane) {
              lane.updateSymbol({ lineOpacity: 0.8, lineWidth: 12 });
            }

            if (laneDebugLayer.value) {
              const allGeos = laneDebugLayer.value.getGeometries();
              allGeos.forEach((geo: any) => {
                const gp = geo.getProperties();
                if (
                  gp.isConnection &&
                  lp.direction === "in" &&
                  gp.from === lp.edgeId &&
                  gp.fromLane === lp.laneIndex
                ) {
                  geo.updateSymbol({ lineWidth: 4, lineOpacity: 0.9 });
                }
              });
            }
          });

          maptalksLine.on("click", (e: any) => {
            const currentLane = e.target;
            const laneProps = currentLane.getProperties();

            if (!selectedLaneForConnection.value) {
              selectedLaneForConnection.value = currentLane;
            } else {
              const firstLane = selectedLaneForConnection.value;
              const firstProps = firstLane.getProperties();

              if (
                firstProps.direction === "in" &&
                laneProps.direction === "out"
              ) {
                addManualConnection({
                  nodeId,
                  control: node.getCoordinates(),
                  from: firstProps.edgeId,
                  to: laneProps.edgeId,
                  fromLane: firstProps.laneIndex,
                  toLane: laneProps.laneIndex,
                  start: firstProps.connectPoint,
                  end: laneProps.connectPoint,
                });
              } else {
                console.warn("Invalid connection: Must be IN -> OUT");
              }

              firstLane.updateSymbol({
                lineColor:
                  firstProps.direction === "in" ? "#3498db" : "#62686bff",
                lineOpacity: 0.8,
                lineWidth: 12,
              });
              selectedLaneForConnection.value = null;
            }
          });

          laneDebugLayer.value?.addGeometry(maptalksLine);
        } catch (err) {
          console.warn("Error generating lane debug visual:", err);
        }
      }
    });

    if (existingConnections && existingConnections.length > 0) {
      loadExistingConnections({
        nodeId,
        control: node.getCoordinates(),
        existingConnections,
        laneCache,
      });
    }

    drawIntersectionArea(node, laneCache);
  }

  function drawIntersectionArea(
    node: any,
    laneCache: Map<string, Map<number, any>>,
  ) {
    if (!laneDebugLayer.value) return;

    const points: any[] = [];
    laneCache.forEach((lanes) => {
      lanes.forEach((pt) => {
        if (
          !points.some(
            (p) => Math.abs(p.x - pt.x) < 1e-8 && Math.abs(p.y - pt.y) < 1e-8,
          )
        ) {
          points.push(pt);
        }
      });
    });

    if (points.length < 3) return;

    const center = node.getCoordinates();

    points.sort((a, b) => {
      const angleA = Math.atan2(a.y - center.y, a.x - center.x);
      const angleB = Math.atan2(b.y - center.y, b.x - center.x);
      return angleA - angleB;
    });

    const intersectionPolygon = new maptalks.Polygon([points], {
      symbol: {
        lineColor: "#8a995482",
        lineWidth: 2,
        lineDasharray: [8, 4],
        polygonFill: "#d2cbb1ff",
        polygonOpacity: 0.9,
        lineOpacity: 0.8,
      },
      properties: {
        isIntersectionArea: true,
      },
    });

    laneDebugLayer.value.addGeometry(intersectionPolygon);
    intersectionPolygon.bringToBack();
  }

  function showEdgeLaneDebug(edge: any) {
    if (!laneDebugLayer.value) return;

    clearEdgeLaneDebug();

    const props = edge.getProperties();
    const lanes = props.LANES || 1;

    const coords_ = edge.getCoordinates();
    const coords = coords_[0];
    if (!coords || coords.length < 2) return;

    const turfCoords: number[][] = coords.map((c: any) => [c.x, c.y]);

    const lineFeature: any = {
      type: "Feature",
      properties: {},
      geometry: {
        type: "LineString",
        coordinates: turfCoords,
      },
    };

    const zoom = map.value?.getZoom() || 17;
    const zoomScale = Math.pow(2, 17 - zoom);

    for (let laneIdx = 0; laneIdx < lanes; laneIdx++) {
      const offsetDist = ((lanes - 1) / 2 - laneIdx) * 6.0 * zoomScale;

      try {
        const offsetLine: any = lineOffset(lineFeature, offsetDist, {
          units: "meters",
        });

        if (
          !offsetLine?.geometry?.coordinates ||
          offsetLine.geometry.coordinates.length < 2
        )
          continue;

        const hasNaN = offsetLine.geometry.coordinates.some(
          (coord: any) =>
            !Array.isArray(coord) || isNaN(coord[0]) || isNaN(coord[1]),
        );
        if (hasNaN) continue;

        const maptalksLine = maptalks.GeoJSON.toGeometry(offsetLine);
        if (!maptalksLine) continue;

        maptalksLine.setSymbol({
          lineColor: "#62686bff",
          lineWidth: Math.round(10 * zoomScale),
          textName: laneIdx + "",
          textSize: 13,
          textFill: "white",
          textWeight: "bold",
          lineCap: "round",
        });

        maptalksLine.setProperties({
          isEdgeLaneDebug: true,
          edgeId: props.LINK_ID,
          laneIndex: laneIdx,
        });

        laneDebugLayer.value?.addGeometry(maptalksLine);
      } catch (err) {
        console.warn("Error in showEdgeLaneDebug:", err);
      }
    }
  }

  function refreshEdgeLaneDebug(lanes: number) {
    if (!currentDebugEdge.value) return;
    const props = currentDebugEdge.value.getProperties();
    if (props) {
      props.LANES = lanes;
    }
    showEdgeLaneDebug(currentDebugEdge.value);
  }

  function clearEdgeLaneDebug() {
    if (!laneDebugLayer.value) return;
    const geos = laneDebugLayer.value.getGeometries();
    const toRemove = geos.filter(
      (g: any) => g.getProperties()?.isEdgeLaneDebug,
    );
    toRemove.forEach((g: any) => laneDebugLayer.value?.removeGeometry(g));
  }

  function setSelectedSignalNode(node: any) {
    signalStore.setSelectedSignalNode(node);
  }

  function clearSignalSelection() {
    if (laneDebugLayer.value) {
      laneDebugLayer.value.clear();
    }
    selectedLaneForConnection.value = null;
  }

  function setCurrentDebugEdge(edge: any) {
    currentDebugEdge.value = edge;
  }

  function cleanupSignalConnections() {
    clearSignalSelection();
    cleanupConnectionEditor();
    signalStore.setSelectedSignalNode(null);
    currentDebugEdge.value = null;
  }

  const { selectedSignalNode, currentConnections } = storeToRefs(signalStore);

  return {
    selectedSignalNode: readonly(selectedSignalNode),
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
  };
};
