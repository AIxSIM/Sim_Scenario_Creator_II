// 지도 엣지와 노드 레이어의 생성, 동기화, 정리를 담당하는 composable
import * as maptalks from "maptalks";
import { ref, watch, type Ref } from "vue";

import { nodeLayer, nodeMapper } from "./useNode";
import { useContextStore } from "~/store/context";

export const edgeLayer = ref<maptalks.VectorLayer | null>(null);
export const laneDebugLayer = ref<maptalks.VectorLayer | null>(null);

type UseEdgeLayerOptions = {
  currentScenarioId: Ref<string | null | undefined>;
  currentEventId: Ref<string | null | undefined>;
  edgeMapper: (edge: any) => void;
  refreshEdgeStates: (eventId?: string) => Promise<any>;
  closeSelectedEdge: () => void;
};

export function safeDisposeGeometry(g: any) {
  if (!g) return;

  try {
    g.closeMenu?.();
  } catch {}

  try {
    g.removeMenu?.();
  } catch {}

  try {
    g.getLayer?.()?.removeGeometry?.(g);
  } catch {
    try {
      g.remove?.();
    } catch {}
  }
}

function safeClearLayer(layer: any) {
  if (!layer) return;

  const geos = layer.getGeometries?.() || [];

  geos.forEach((g: any) => {
    try {
      g.closeMenu?.();
    } catch {}

    try {
      g.removeMenu?.();
    } catch {}
  });

  layer.clear();
}

function _isCoordInExtent(
  coord: number[],
  extent: {
    xmin: number;
    ymin: number;
    xmax: number;
    ymax: number;
  },
): boolean {
  return (
    coord[0] >= extent.xmin &&
    coord[0] <= extent.xmax &&
    coord[1] >= extent.ymin &&
    coord[1] <= extent.ymax
  );
}

function _isGeometryInExtent(
  coords: any,
  extent: { xmin: number; ymin: number; xmax: number; ymax: number },
): boolean {
  if (!coords?.length) return false;
  if (typeof coords[0]?.[0] === "number") {
    return coords.some((c: number[]) => _isCoordInExtent(c, extent));
  }
  return coords.some((sub: any) => _isGeometryInExtent(sub, extent));
}

export const useEdgeLayer = ({
  currentScenarioId,
  currentEventId: xx,
  edgeMapper,
  refreshEdgeStates,
  closeSelectedEdge,
}: UseEdgeLayerOptions) => {
  const { $log } = useNuxtApp();

  const { map } = useMap();
  const visibleEdgeLayer = ref(false);
  let _registeredViewportMap: maptalks.Map | null = null;
  let _viewportHandler: ((...args: any[]) => void) | null = null;
  let _viewportDebounceTimer: ReturnType<typeof setTimeout> | null = null;
  const contextStore = useContextStore();
  const { eventId: currentEventId } = storeToRefs(contextStore);

  watch(visibleEdgeLayer, (newValue) => {
    newValue ? edgeLayer.value?.show() : edgeLayer.value?.hide();
  });

  async function initEdgeLayer(): Promise<any> {
    $log.info("✅ 네트워크 초기화 시작");
    if (!map.value) {
      console.warn("map object is not ready...");
      return;
    }

    if (!edgeLayer.value) {
      edgeLayer.value = new maptalks.VectorLayer("edges", [], {
        minZoom: 15,
        maxZoom: 25,
      }).addTo(map.value);
      // .bringToBack();
    }

    if (!nodeLayer.value) {
      nodeLayer.value = new maptalks.VectorLayer("nodes", [], {
        minZoom: 15,
        maxZoom: 25,
      }).addTo(map.value);
      // .bringToBack();
    }

    if (!laneDebugLayer.value) {
      laneDebugLayer.value = new maptalks.VectorLayer("debug_lanes", [])
        .addTo(map.value)
        .bringToFront();
    }

    closeSelectedEdge();
    safeClearLayer(edgeLayer.value);
    safeClearLayer(nodeLayer.value);

    if (map.value && _registeredViewportMap !== map.value) {
      _registeredViewportMap = map.value;
      const debouncedSync = () => {
        if (_viewportDebounceTimer) clearTimeout(_viewportDebounceTimer);
        _viewportDebounceTimer = setTimeout(async () => {
          const synced = await syncEdgesToViewport();
          if (synced) {
            await refreshEdgeStates();
          }
        }, 400);
      };
      map.value.on("moveend", debouncedSync);
      map.value.on("zoomend", debouncedSync);
      _viewportHandler = debouncedSync;
    }

    const synced = await syncEdgesToViewport();
    const onewaySettings = synced ? await refreshEdgeStates("123") : null;

    $log.info("✅ 네트워크 초기화 완료");

    return {
      edgeLayer: edgeLayer.value,
      oneway: onewaySettings,
    };
  }

  async function syncEdgesToViewport() {
    console.log("syncEdgesToViewport");
    if (!map.value) {
      return false;
    }
    if (map.value.getZoom() < 15) {
      return false;
    }

    if (!map.value || !edgeLayer.value || !currentScenarioId.value) {
      return false;
    }
    try {
      const extent = map.value.getExtent();
      if (
        extent.xmin == null ||
        extent.xmax == null ||
        extent.ymin == null ||
        extent.ymax == null
      ) {
        return false;
      }

      const r1: any = await $fetch<any[]>(`/api/edges`, {
        query: {
          dongs: [],
          scenarioId: currentScenarioId.value,
          eventId: currentEventId.value,
          extent,
        },
      });
      const features: any[] = r1;
      if (!Array.isArray(features)) return false;

      const existing = edgeLayer.value.getGeometries();
      const bufferX = (extent.xmax - extent.xmin) * 0.2;
      const bufferY = (extent.ymax - extent.ymin) * 0.2;
      const bufferExtent = {
        xmin: extent.xmin - bufferX,
        xmax: extent.xmax + bufferX,
        ymin: extent.ymin - bufferY,
        ymax: extent.ymax + bufferY,
      };

      const toRemove = existing.filter((g: any) => {
        const geoJSON = g.toGeoJSON();
        const coords = geoJSON?.geometry?.coordinates;
        return !_isGeometryInExtent(coords, bufferExtent);
      });
      toRemove.forEach((g: any) => safeDisposeGeometry(g));
      const remainingIds = new Set(
        edgeLayer.value
          .getGeometries()
          .map((g: any) => g.getProperties()?.LINK_ID)
          .filter((id: unknown): id is string | number => id != null)
          .map(String),
      );
      $log.info(
        `[useEdge] viewport sync: edge ${toRemove.length}개 제거, ` +
          `${existing.length - toRemove.length}개 유지`,
      );

      const toAdd = features.filter((f: any) => {
        const id = f.properties?.LINK_ID;
        return (
          id != null && !remainingIds.has(String(id)) && f.geometry !== null
        );
      });
      $log.info(`[useEdge] viewport sync: edge ${toAdd.length}개 추가`);
      if (toAdd.length > 0) {
        for (let i = 0; i < toAdd.length; i += 100) {
          const batch = toAdd.slice(i, i + 100);
          const geometries = maptalks.GeoJSON.toGeometry(batch, edgeMapper);
          const invalidGeometryIndex = geometries.findIndex(
            (geometry: any) => !geometry,
          );
          if (invalidGeometryIndex >= 0) {
            const feature = batch[invalidGeometryIndex];
            console.error("[useEdge] invalid edge geometry", {
              index: i + invalidGeometryIndex,
              linkId: feature?.properties?.LINK_ID,
              feature,
            });
          }
          edgeLayer.value?.addGeometry(geometries);
        }
      }

      if (!nodeLayer.value) {
        $log.info("[useEdge] viewport sync: nodeLayer 없음, 스킵");
      } else {
        const nodeR1: any = await $fetch<any[]>(`/api/nodes`, {
          query: {
            dongs: [],
            scenarioId: currentScenarioId.value,
            eventId: currentEventId.value,
            extent,
          },
        });
        const nodeFeatures: any[] = nodeR1.features || nodeR1;
        if (!Array.isArray(nodeFeatures)) return false;

        const nodeExisting = nodeLayer.value.getGeometries();
        const nodeExistingIds = new Set<string>();
        nodeExisting.forEach((g: any) => {
          const id = g.getProperties()?.NODE_ID;
          if (id != null) nodeExistingIds.add(String(id));
        });

        const nodeToRemove = nodeExisting.filter((g: any) => {
          const coord = g.getCoordinates();
          return !_isCoordInExtent([coord.x, coord.y], bufferExtent);
        });
        nodeToRemove.forEach((g: any) => nodeLayer.value?.removeGeometry(g));
        $log.info(
          `[useEdge] viewport sync: node ${nodeToRemove.length}개 제거, ` +
            `${nodeExisting.length - nodeToRemove.length}개 유지`,
        );

        const nodeToAdd = nodeFeatures.filter((f: any) => {
          const id = f.properties?.NODE_ID;
          return id != null && !nodeExistingIds.has(String(id));
        });
        $log.info(`[useEdge] viewport sync: node ${nodeToAdd.length}개 추가`);
        if (nodeToAdd.length > 0) {
          for (let i = 0; i < nodeToAdd.length; i += 100) {
            const batch = nodeToAdd.slice(i, i + 100);
            const geometries = maptalks.GeoJSON.toGeometry(batch, nodeMapper);
            nodeLayer.value?.addGeometry(geometries);
          }
        }
      }
      $log.info("[useEdge] viewport sync success");
      return true;
    } catch (err) {
      $log.info(`[useEdge] viewport sync failed: ${err}`);
      return false;
    }
  }

  function cleanupEdgeLayer() {
    if (_registeredViewportMap && _viewportHandler) {
      _registeredViewportMap.off("moveend", _viewportHandler);
      _registeredViewportMap.off("zoomend", _viewportHandler);
    }
    _registeredViewportMap = null;
    _viewportHandler = null;
    if (_viewportDebounceTimer) clearTimeout(_viewportDebounceTimer);
    _viewportDebounceTimer = null;
    edgeLayer.value = null;
    nodeLayer.value = null;
    laneDebugLayer.value = null;
  }

  return {
    edgeLayer,
    nodeLayer,
    laneDebugLayer,
    visibleEdgeLayer,
    initEdgeLayer,
    syncEdgesToViewport,
    cleanupEdgeLayer,
  };
};
