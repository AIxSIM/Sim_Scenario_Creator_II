import * as maptalks from "maptalks";

import { useLoading } from "./useLoading";
import { createRegularPolygon } from "~/utils/maputils";
import { useContextStore } from "~/store/context";

interface Coordinate {
  x: number;
  y: number;
}

interface EventInfo {
  id?: number | string;
  name: string;
  description: string;
  radius: number;
  width?: number;
  height?: number;
  center?: Coordinate | null;
  coordinates?: any;
  eventType:
    | "nuclear_accident"
    | "flooding"
    | "traffic_accident"
    | "road_construction"
    | "large_event"
    | "new_infrastructure";
  eventAreaType: "circle" | "polygon" | "ellipse" | "link";
  startDateTime: string;
  endDateTime: string;
  projectId: string | null;
  scenarioId: string | null;
  eventId: string | null;
  opacity: number;
  fillColor: string;
  strokeColor: string;
  linkId?: string;
  circleId: string | number;
}

const NEW_EVENT_FILL_COLOR = "#ff0000";
const roundRadius = (radius: number) =>
  Math.round((radius + Number.EPSILON) * 100) / 100;

const createDefaultEvent = (overrides: Partial<EventInfo> = {}): EventInfo => ({
  name: "",
  radius: 2000,
  description: "",
  center: null,
  width: 2000,
  height: 1000,
  eventAreaType: "circle",
  fillColor: "#4CAF50",
  strokeColor: "#2E7D32",
  opacity: 0.1,
  startDateTime: "2025-10-20T13:00",
  endDateTime: "2025-10-20T18:00",
  eventType: "traffic_accident",
  projectId: null,
  scenarioId: null,
  eventId: null,
  circleId: "",
  ...overrides,
});

const buildEventSymbol = (area: EventInfo) => {
  const eventLabel =
    area.eventAreaType === "circle"
      ? `${area.name}\n${(area.radius / 1000).toFixed(1)}km`
      : area.name;

  const isLink = area.linkId || area.eventAreaType === "link" ? true : false;

  const s: any = isLink
    ? getCircleSymbolLink(area)
    : getCircleSymbol(area, eventLabel);

  return s;
};

const getContrastingTextColor = (color: string) => {
  const hex = color.replace("#", "");
  const normalizedHex =
    hex.length === 3
      ? hex
          .split("")
          .map((channel) => channel.repeat(2))
          .join("")
      : hex;

  if (!/^[\da-f]{6}$/i.test(normalizedHex)) return "#111827";

  const channels = normalizedHex
    .match(/.{2}/g)!
    .map((channel) => parseInt(channel, 16) / 255);
  const luminance = channels.reduce(
    (sum, channel, index) =>
      sum +
      [0.2126, 0.7152, 0.0722][index] *
        (channel <= 0.03928
          ? channel / 12.92
          : ((channel + 0.055) / 1.055) ** 2.4),
    0,
  );
  const whiteContrast = 1.05 / (luminance + 0.05);
  const darkContrast = (luminance + 0.05) / 0.05;

  return whiteContrast >= darkContrast ? "#ffffff" : "#111827";
};

const getCircleSymbol = (area: EventInfo, name: string) => {
  const eventColor = area.fillColor || "#ef4444";
  const textColor = getContrastingTextColor(eventColor);

  return {
    lineColor: eventColor,
    lineWidth: 3,
    lineDasharray: [16, 8],
    lineOpacity: 1,
    polygonFill: eventColor,
    polygonOpacity: Math.max(area.opacity || 0, 0.18),
    textName: name || area.name,
    textPlacement: "center",
    textFill: textColor,
    textSize: 14,
    textWeight: "bold",
    textFaceName: "sans-serif",
    textHaloFill: textColor === "#ffffff" ? "#111827" : "#ffffff",
    textHaloRadius: 2,
    textHaloOpacity: 1,
    textHorizontalAlignment: "middle",
    textVerticalAlignment: "middle",
    textWrapWidth: 180,
    textLineSpacing: 3,
  };
};

const getCircleSymbolLink = (area: EventInfo) => ({
  textName: "🚫",
  textSize: 30,
  textOpacity: 1,
});

const getEventPulseSymbol = (area: EventInfo) =>
  area.linkId || area.eventAreaType === "link"
    ? {
        textSize: 38,
        textOpacity: 0.65,
      }
    : {
        lineWidth: 6,
        polygonOpacity: Math.min(Math.max(area.opacity || 0, 0.18) + 0.1, 0.75),
      };

const config = useRuntimeConfig();
const API_EVENT_AREA_BASE_URL = config.public.API_EVENT_AREA_BASE_URL;

type UseEventOptions = {
  hideBlockedEdges?: () => void;
};

// 예외사건 관리 composable
export const useEvent = ({ hideBlockedEdges }: UseEventOptions = {}) => {
  const contextStore = useContextStore();
  const { $log } = useNuxtApp();
  const { scenarioId: currentScenarioId, eventId: currentEventId } =
    storeToRefs(contextStore);

  const { isLoading, loadingMessage, mouseLoading } = useLoading();

  const newEvent = ref<EventInfo>(createDefaultEvent());

  const isAddMode = ref(false);
  const showModal = ref(false);
  const isEdit = ref(false);
  const currentEditId = ref(null);
  const eventList = ref<EventInfo[]>([]);
  const { getMap } = useMap();
  const eventAreaLayer = ref<maptalks.VectorLayer | null>(null);
  const eventAnimations = new Map<maptalks.Geometry, { cancel: () => void }>();
  const eventAnimationAreas = new Map<maptalks.Geometry, EventInfo>();
  const hiddenEventIds = ref(new Set<string | number>());
  const selectedEventArea = ref<EventInfo | null>(null);
  const selectedEventPosition = ref<{ x: number; y: number } | null>(null);
  const selectedEventMenuOptions = ref<any>(null);
  const circleDrawStart = ref<any>(null);
  const circleDrawPreview = ref<maptalks.Circle | null>(null);
  const circleDrawGuide = ref<maptalks.LineString | null>(null);
  const circleDrawRadiusLabel = ref<maptalks.Label | null>(null);
  const polygonDrawPoints = ref<any[]>([]);
  const polygonDrawPreview = ref<maptalks.LineString | null>(null);
  const polygonDrawStartHandle = ref<maptalks.Marker | null>(null);
  const previousDragPan = ref<boolean | null | undefined>(null);

  const showLoading = (message: string) => {
    loadingMessage.value = message;
    isLoading.value = true;
  };

  const hideLoading = () => {
    loadingMessage.value = "";
    isLoading.value = false;
  };

  const eventAreaModes = ref([
    { name: "원", code: "circle" },
    { name: "다각형", code: "polygon" },
    { name: "타원", code: "ellipse" },
    { name: "링크", code: "link" },
  ]);

  const eventAreaType = ref({ name: "원", code: "circle" });
  const route = useRoute();

  const currentProjectId = computed(() => route.params.id as string);

  const incomingEdges = ref<any[]>([]);

  const disableMapDragPan = () => {
    if (previousDragPan.value !== null) return;

    const map = getMap();
    if (!map) return;

    previousDragPan.value = map.options.dragPan;
    map.options.dragPan = false;
  };

  const restoreMapDragPan = () => {
    if (previousDragPan.value === null) return;

    const map = getMap();
    if (map) map.options.dragPan = previousDragPan.value;
    previousDragPan.value = null;
  };

  watch(
    () => eventAreaType.value.code,
    (areaType) => {
      if (!isAddMode.value) return;
      if (areaType === "circle") disableMapDragPan();
      else restoreMapDragPan();
    },
  );

  watch(currentEventId, (eventId) => {
    // if (eventAreaLayer.value) {
    //   eventAreaLayer.value.getGeometries().forEach((g: any) => {
    //     if (g.properties.EVENT_ID === eventId) {
    //       g.show();
    //     } else {
    //       g.hide();
    //     }
    //   });
    // }
    initializeLayer();
  });

  const updateEvent = (nEvent: EventInfo) => {
    if (!eventAreaLayer.value) return;

    // eventAreaLayer.value.getGeometries().forEach((geom) => {
    //   console.log(geom.properties, nEvent.circleId);
    // });

    const geometry = eventAreaLayer.value
      .getGeometries()
      .find((geom) => geom.properties.id === nEvent.circleId);

    if (!geometry) return;

    stopEventAnimation(geometry, nEvent);
    if (nEvent.eventAreaType === "circle") {
      const circle = geometry as maptalks.Circle;
      if (circle.getRadius() !== nEvent.radius) {
        circle.setRadius(nEvent.radius);
      }
    }

    const symbol = buildEventSymbol(nEvent);

    geometry.setSymbol(symbol);
    geometry.setProperties({
      ...geometry.getProperties(),
      radius: roundRadius(nEvent.radius),
      description: nEvent.description,
      fillColor: nEvent.fillColor,
      opacity: nEvent.opacity,
      eventAreaType: nEvent.eventAreaType,
    });
    eventAnimationAreas.set(geometry, nEvent);
    startEventAnimation(geometry, nEvent);
  };

  const stopEventAnimation = (geometry: maptalks.Geometry, area: EventInfo) => {
    eventAnimations.get(geometry)?.cancel();
    eventAnimations.delete(geometry);
    geometry.setSymbol(buildEventSymbol(area));
  };

  const startEventAnimation = (
    geometry: maptalks.Geometry,
    area: EventInfo,
  ) => {
    if (
      isAddMode.value ||
      (geometry as any).isEditing?.() ||
      !((geometry as any).isVisible?.() ?? true) ||
      !eventAreaLayer.value?.isVisible()
    ) {
      return;
    }

    stopEventAnimation(geometry, area);
    const animation = (geometry as any).animate(
      { symbol: getEventPulseSymbol(area) },
      { duration: 1600, easing: "upAndDown", repeat: true },
    );
    eventAnimations.set(geometry, animation);
  };

  const stopAllEventAnimations = () => {
    eventAnimationAreas.forEach((area, geometry) => {
      stopEventAnimation(geometry, area);
    });
  };

  const startAllEventAnimations = () => {
    eventAnimationAreas.forEach((area, geometry) => {
      startEventAnimation(geometry, area);
    });
  };

  const updateEventAreaDraggable = () => {
    eventAreaLayer.value?.getGeometries().forEach((geometry: any) => {
      geometry.config({
        draggable: false,
      });
    });

    if (isAddMode.value) stopAllEventAnimations();
    else startAllEventAnimations();
  };

  const endEventAreaEditing = () => {
    let hasEditingArea = false;

    eventAreaLayer.value?.getGeometries().forEach((geometry: any) => {
      if (!geometry.isEditing?.()) return;

      geometry.endEdit();
      hasEditingArea = true;
    });

    return hasEditingArea;
  };

  const addEventArea = (area: EventInfo) => {
    const map = getMap();
    if (!map) return;
    if (!eventAreaLayer.value) {
      eventAreaLayer.value = new maptalks.VectorLayer("eventArea", []).addTo(
        map,
      );
    }

    let geometry: maptalks.Geometry;

    if (area.eventAreaType === "polygon") {
      let coords = area.coordinates;
      // Legacy data check: if coordinates is a point object instead of an array of rings
      if (coords && !Array.isArray(coords) && coords.x !== undefined) {
        coords = [
          createRegularPolygon(
            new maptalks.Coordinate(coords.x, coords.y),
            area.radius || 2000,
            4,
            map.getProjection(),
            0,
          ),
        ];
      }
      geometry = new maptalks.Polygon(coords);
    } else if (area.eventAreaType === "ellipse") {
      const center = area.center ? [area.center.x, area.center.y] : [0, 0];
      const w = area.width || area.radius || 100;
      const h = area.height || (area.radius ? area.radius * 0.5 : 50);
      geometry = new maptalks.Ellipse(center as any, w, h);
    } else if (area.eventAreaType === "link") {
      const center = area.center ? [area.center.x, area.center.y] : [0, 0];
      geometry = new maptalks.Marker(center as any);
    } else {
      // default: circle
      const center = area.center ? [area.center.x, area.center.y] : [0, 0];
      geometry = new maptalks.Circle(center as any, area.radius);
    }

    geometry.setSymbol(buildEventSymbol(area));
    geometry.setProperties({
      id: area.id,
      EVENT_ID: area.eventId,
      linkId: area.linkId,
    });

    geometry.config({
      draggable: false,
      editable: true,
    });

    // Event Handlers
    geometry.on("click", (e: any) => {
      e.domEvent.stopPropagation();
      if (e.domEvent.ctrlKey) {
        geometry.isEditing() ? geometry.endEdit() : geometry.startEdit();
      } else {
        showCircleInfo(area);
      }
    });

    geometry.on("dblclick", (e: any) => {
      e.domEvent.stopPropagation();
      geometry.isEditing() ? geometry.endEdit() : geometry.startEdit();
    });

    geometry.on("dragend", () => {
      const coords =
        area.eventAreaType === "polygon"
          ? (geometry as maptalks.Polygon).getCoordinates()
          : (geometry as any).getCenter();
      updateCircleCoordinates(area.id + "", coords);
    });

    geometry.on("shapechange", () => {
      if (
        area.eventAreaType === "circle" &&
        (geometry as maptalks.Circle).getRadius
      ) {
        updateEventAreaSize(area.id + "", {
          radius: (geometry as maptalks.Circle).getRadius(),
        });
      } else if (
        area.eventAreaType === "ellipse" &&
        (geometry as maptalks.Ellipse).getWidth
      ) {
        updateEventAreaSize(area.id + "", {
          width: (geometry as maptalks.Ellipse).getWidth(),
          height: (geometry as maptalks.Ellipse).getHeight(),
        });
      }
    });

    geometry.on("editstart", () => {
      stopEventAnimation(geometry, area);
      geometry.updateSymbol({
        textName: null,
        polygonFill: "#FF9800",
        polygonOpacity: 0.3,
      });
    });

    geometry.on("editend", () => {
      geometry.setSymbol(buildEventSymbol(area));
      const coords =
        area.eventAreaType === "polygon"
          ? (geometry as maptalks.Polygon).getCoordinates()
          : (geometry as any).getCenter();
      updateCircleCoordinates(area.id + "", coords);
      startEventAnimation(geometry, area);
    });

    geometry.on("mouseenter", () => {
      // eventAreaLayer.value?.bringToFront();
    });

    geometry.on("contextmenu", (e: any) => {
      e.domEvent?.preventDefault();
      e.domEvent?.stopPropagation();
      selectedEventArea.value = area;
      selectedEventPosition.value = {
        x: e.domEvent.clientX,
        y: e.domEvent.clientY,
      };
      selectedEventMenuOptions.value = setupContextMenu(geometry, area);
    });

    eventAreaLayer.value?.addGeometry(geometry);
    eventAnimationAreas.set(geometry, area);
    startEventAnimation(geometry, area);
  };

  const closeSelectedEventArea = () => {
    selectedEventArea.value = null;
    selectedEventPosition.value = null;
    selectedEventMenuOptions.value = null;
  };

  const runSelectedEventAction = async (itemName: string) => {
    const menuItem = selectedEventMenuOptions.value?.items?.find(
      (item: any) => item.item === itemName,
    );
    await menuItem?.click?.();
  };

  const setupContextMenu = (geometry: maptalks.Geometry, area: EventInfo) => {
    return {
      items: [
        {
          item: "진입도로 차단",
          async click() {
            if (!currentEventId.value) {
              alert("먼저 트랙에서 이벤트를 선택하세요.");
              return;
            }

            const map = getMap();
            const edgeLayer: any = map?.getLayer("edges");
            edgeLayer?.getGeometries().forEach((e: any) => {
              if (e.properties.IS_BLOCKED) {
                e.properties.AREA_ID = undefined;
                e.properties.IS_BLOCKED = false;
                e.updateSymbol({
                  lineColor: "gray",
                  lineWidth: 3,
                  textName: "",
                }).config({
                  arrowStyle: "none",
                });
              }
            });

            loadingMessage.value = "링크 검색중...";
            isLoading.value = true;

            if (area.eventAreaType === "circle") {
              const center = (geometry as any).getCenter();
              if (center) {
                const radius = (geometry as maptalks.Circle).getRadius
                  ? (geometry as maptalks.Circle).getRadius()
                  : 0;
                try {
                  const rrr = await postAccessControl({
                    type: area.eventAreaType, // circle | polygon
                    center,
                    radius: radius,
                  });

                  incomingEdges.value = rrr.data.inboundEdges;
                } catch (err) {
                  console.warn(err);
                }
              }
            } else if (
              area.eventAreaType === "polygon" &&
              (geometry as maptalks.Polygon).getCoordinates
            ) {
              const coordinates = (geometry as maptalks.Polygon)
                .getCoordinates()[0]
                .map((coordinate: any) => [coordinate.x, coordinate.y]);

              try {
                const rrr = await postAccessControl({
                  type: area.eventAreaType,
                  coordinates,
                });

                incomingEdges.value = rrr.data.inboundEdges;
              } catch (err) {
                console.warn(err);
              }
            }

            isLoading.value = false;
          },
        },
        {
          item: "차단링크 보이기",
          async click() {
            await retrieveAccessControl();
          },
        },
        {
          item: "차단링크 감추기",
          click() {
            hideBlockedEdges?.();
          },
        },
        {
          item: "차단목록 초기화",
          async click() {
            if (!currentEventId.value) {
              console.warn("먼저 이벤트를 선택하세요.");
              return;
            }
            const map = getMap();
            const edgeLayer: any = map?.getLayer("edges");
            edgeLayer?.getGeometries().forEach((e: any) => {
              if (e.properties.IS_BLOCKED) {
                e.properties.AREA_ID = undefined;
                e.properties.IS_BLOCKED = false;
                e.updateSymbol({
                  lineColor: "gray",
                  lineWidth: 3,
                  textName: "",
                }).config({
                  arrowStyle: "none",
                });
              }
            });

            await deleteAccessControl();
          },
        },
        {
          item: "맨뒤로 보내기",
          click() {
            geometry.bringToBack();
          },
        },
      ],
    };
  };

  const API_ACCESS_CONTROL_BASE = "/api/accesscontrols";

  async function retrieveAccessControl() {
    try {
      const result = await $fetch<any>(
        `${API_ACCESS_CONTROL_BASE}/scenario_01`,
        {
          method: "GET",
          query: {
            scenarioId: currentScenarioId.value,
            eventId: currentEventId.value,
            // areaId: geometry.properties.id,
          },
        },
      );

      if (result.data?.inboundEdges) {
        const inboundEdges = result.data.inboundEdges || [];
        incomingEdges.value = inboundEdges;
      }
    } catch (err) {
      if (err instanceof Error) {
        console.warn(err.message);
      } else {
        console.warn(String(err));
      }
    }
  }

  async function postAccessControl(data: any) {
    return $fetch<any>(`${API_ACCESS_CONTROL_BASE}/scenario_01`, {
      method: "POST",
      body: {
        scenarioId: currentScenarioId.value,
        eventId: currentEventId.value,
        // areaId: geometry.properties.id,
        area: {
          // type: area.eventAreaType, // circle | polygon
          // center,
          // radius: radius,
          ...data,
        },
      },
    });
  }

  async function deleteAccessControl() {
    return $fetch<any>(`${API_ACCESS_CONTROL_BASE}/scenario_01`, {
      method: "DELETE",
      body: {
        scenarioId: currentScenarioId.value,
        eventId: currentEventId.value,
        // areaId: geometry.properties.id,
        target: "inboundEdges",
      },
    });
  }

  const initializeLayer = async () => {
    $log.info("✅ 예외사건 레이어 초기화 시작");

    const events: any[] = await $fetch<any[]>(`/api/eventareas/`, {
      method: "GET",
      query: {
        projectId: currentScenarioId.value,
        scenarioId: currentScenarioId.value,
      },
    });

    let map = getMap();

    while (!map) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      map = getMap();
    }

    if (!map) {
      console.warn("maptalks.map object is not ready!");
      return;
    }

    if (!eventAreaLayer.value) {
      eventAreaLayer.value = new maptalks.VectorLayer("eventArea", []);
      eventAreaLayer.value.addTo(map);
    }

    eventList.value = [];
    hiddenEventIds.value = new Set();
    if (eventAreaLayer.value) {
      stopAllEventAnimations();
      eventAreaLayer.value.clear();
    }
    eventAnimationAreas.clear();

    (events || []).forEach((event: any) => {
      if (event.eventId === currentEventId.value) {
      }
      const eventData = {
        ...event,
        circleId: event.id,
        areaId: event.id,
        radius: event.radius || 100,
        width: event.width || 100,
        height: event.height || 50,
      };
      eventList.value.push(eventData);
      addEventArea(eventData);
    });

    $log.info("✅ 예외사건 레이어 초기화 완료");
  };

  const getEventApiPayload = (event: EventInfo) => {
    return {
      id: event.id,
      name: event.name,
      description: event.description || "",
      radius: roundRadius(event.radius || 100),
      width: Math.floor(event.width || 100),
      height: Math.floor(event.height || 50),
      center: event.center,
      coordinates: event.coordinates,
      fillColor: event.fillColor,
      strokeColor: event.strokeColor,
      opacity: event.opacity,
      startDateTime: event.startDateTime,
      endDateTime: event.endDateTime,
      eventType: event.eventType,
      eventAreaType: event.eventAreaType,
      projectId: event.projectId,
      scenarioId: event.scenarioId,
      eventId: event.eventId,
    };
  };

  const syncEventWithApi = async (
    event: EventInfo,
    method: "POST" | "PUT" = "PUT",
  ) => {
    try {
      const payload = getEventApiPayload(event);

      const result: any = await $fetch("/api/eventareas", {
        method,
        body: payload,
      });
      return result;
    } catch (e) {
      console.error(`Failed to ${method} event:`, e);
      throw e;
    }
  };

  /**
   * 맵에서 좌표를 클릭했을 때 해당 좌표에 있는 edge를 찾는 함수
   * @param coordinate
   * @returns
   */
  async function findLink(coordinate: any): Promise<string | null> {
    return new Promise((resolve, reject) => {
      const map = getMap();
      if (!map) {
        reject(null);
        return;
      }

      const layer = map?.getLayer("edges");
      if (!layer) {
        reject(null);
        return;
      }

      map.identify(
        {
          coordinate, // 클릭한 좌표
          layers: [layer], // 검색할 레이어들 (선택사항)
        },
        async (geos) => {
          const edge = geos[0];
          if (!edge) {
            reject(null);
            return;
          }
          resolve(edge.properties.LINK_ID);
        },
      );
    });
  }

  const clearCircleDrawPreview = () => {
    circleDrawPreview.value?.remove();
    circleDrawGuide.value?.remove();
    circleDrawRadiusLabel.value?.remove();
    circleDrawPreview.value = null;
    circleDrawGuide.value = null;
    circleDrawRadiusLabel.value = null;
    circleDrawStart.value = null;
  };

  const getCircleDrawLabelCoordinate = (coordinate: any) => ({
    x: (circleDrawStart.value.x + coordinate.x) / 2,
    y: (circleDrawStart.value.y + coordinate.y) / 2,
  });

  const clearPolygonDrawPreview = () => {
    polygonDrawPreview.value?.remove();
    polygonDrawStartHandle.value?.remove();
    polygonDrawPreview.value = null;
    polygonDrawStartHandle.value = null;
    polygonDrawPoints.value = [];
  };

  const updatePolygonDrawPreview = (coordinate: any) => {
    const map = getMap();
    if (!map || polygonDrawPoints.value.length === 0) return;

    const coordinates = [...polygonDrawPoints.value, coordinate];
    if (!polygonDrawPreview.value) {
      polygonDrawPreview.value = new maptalks.LineString(coordinates).setSymbol(
        {
          lineColor: NEW_EVENT_FILL_COLOR,
          lineWidth: 3,
          lineDasharray: [8, 4],
        },
      );

      if (!eventAreaLayer.value) {
        eventAreaLayer.value = new maptalks.VectorLayer("eventArea", []).addTo(
          map,
        );
      }
      polygonDrawStartHandle.value = new maptalks.Marker(
        polygonDrawPoints.value[0],
        {
          symbol: {
            markerType: "ellipse",
            markerWidth: 28,
            markerHeight: 28,
            markerFill: NEW_EVENT_FILL_COLOR,
            markerFillOpacity: 0.9,
            markerLineColor: "#ffffff",
            markerLineWidth: 3,
          },
        },
      );
      polygonDrawStartHandle.value.on("click", async (e: any) => {
        e.domEvent?.stopPropagation();
        if (polygonDrawPoints.value.length < 3) return;

        const firstPoint = polygonDrawPoints.value[0];
        const coordinates = [[...polygonDrawPoints.value, firstPoint]];
        clearPolygonDrawPreview();
        await createEventFromMapClick(
          {
            ...e,
            coordinate: firstPoint,
          },
          undefined,
          coordinates,
        );
      });
      eventAreaLayer.value.addGeometry([
        polygonDrawPreview.value,
        polygonDrawStartHandle.value,
      ]);
      return;
    }

    polygonDrawPreview.value.setCoordinates(coordinates);
  };

  const handleCircleDrawStart = (e: any) => {
    if (!isAddMode.value || eventAreaType.value.code !== "circle") return;

    const map = getMap();
    if (!map) return;

    disableMapDragPan();
    clearCircleDrawPreview();
    circleDrawStart.value = e.coordinate;
    circleDrawPreview.value = new maptalks.Circle(e.coordinate, 0).setSymbol({
      ...getCircleSymbol(
        createDefaultEvent({
          fillColor: NEW_EVENT_FILL_COLOR,
          opacity: 0.3,
        }),
        "",
      ),
      textName: "",
      polygonOpacity: 0.18,
    });
    circleDrawGuide.value = new maptalks.LineString([
      e.coordinate,
      e.coordinate,
    ]).setSymbol({
      lineColor: NEW_EVENT_FILL_COLOR,
      lineWidth: 2,
      lineDasharray: [6, 4],
    });
    circleDrawRadiusLabel.value = new maptalks.Label("반지름 0.00 km", e.coordinate, {
      textSymbol: {
        textFaceName: "sans-serif",
        textFill: "#ffffff",
        textSize: 13,
        textHaloFill: "#111827",
        textHaloRadius: 2,
      },
    });

    if (!eventAreaLayer.value) {
      eventAreaLayer.value = new maptalks.VectorLayer("eventArea", []).addTo(
        map,
      );
    }
    eventAreaLayer.value.addGeometry([
      circleDrawPreview.value,
      circleDrawGuide.value,
      circleDrawRadiusLabel.value,
    ]);
  };

  const handleCircleDrawMove = (e: any) => {
    if (isAddMode.value && eventAreaType.value.code === "polygon") {
      updatePolygonDrawPreview(e.coordinate);
      return;
    }

    if (!circleDrawStart.value || !circleDrawPreview.value) return;

    const map = getMap();
    if (!map) return;

    const radius = map.computeLength(circleDrawStart.value, e.coordinate);
    circleDrawPreview.value.setRadius(radius);
    circleDrawGuide.value?.setCoordinates([circleDrawStart.value, e.coordinate]);
    circleDrawRadiusLabel.value?.setCoordinates(
      getCircleDrawLabelCoordinate(e.coordinate),
    );
    circleDrawRadiusLabel.value?.setContent(
      `반지름 ${(radius / 1000).toFixed(2)} km`,
    );
  };

  const createEventFromMapClick = async (
    e: any,
    radius?: number,
    coordinates?: any,
  ) => {
    mouseLoading.value = {
      active: true,
      x: e.domEvent.clientX,
      y: e.domEvent.clientY,
      message: "작업 중...",
    };

    // await nextTick();
    await new Promise((resolve) => setTimeout(resolve, 0));

    if (!isAddMode.value) {
      mouseLoading.value.active = false;
      return;
    }

    const map = getMap();
    if (!map) {
      mouseLoading.value.active = false;
      return;
    }

    const initialEvent = createDefaultEvent({
      projectId: currentProjectId.value || "",
      name: "새 이벤트",
      center: e.coordinate,
      fillColor: NEW_EVENT_FILL_COLOR,
      opacity: 0.3,
      radius: radius ?? 2000,
      coordinates,
      eventAreaType: (eventAreaType.value.code as any) || "circle",
    });

    if (initialEvent.eventAreaType === "link") {
      try {
        const layer = map?.getLayer("edges");
        if (!layer) {
          return;
        }

        const [linkId] = await Promise.all([
          findLink(e.coordinate),
          new Promise((resolve) => setTimeout(resolve, 1000)),
        ]);

        if (!linkId) {
          return;
        }
        initialEvent.linkId = linkId;
      } catch (err) {
        console.log("findLink failed or cancelled");
        return;
      } finally {
        mouseLoading.value.active = false;
      }
    }

    if (initialEvent.eventAreaType === "polygon" && !initialEvent.coordinates) {
      initialEvent.coordinates = [
        createRegularPolygon(
          initialEvent.center as any,
          initialEvent.radius,
          5,
          map.getProjection(),
          0,
        ),
      ];
    }

    const payload = {
      ...initialEvent,
      // id: result.id,
      // circleId: result.id,
      scenarioId: currentScenarioId.value,
      eventId: currentEventId.value,
      // areaId: result.id,
    };

    try {
      const result: any = await syncEventWithApi(payload, "POST");
      const savedEvent = {
        ...initialEvent,
        id: result.id,
        circleId: result.id,
        scenarioId: currentScenarioId.value,
        eventId: currentEventId.value,
        areaId: result.id,
      };
      console.log({
        circleId: result.id,
        scenarioId: currentScenarioId.value,
        eventId: currentEventId.value,
        areaId: result.id,
      });
      eventList.value.push(savedEvent);
      addEventArea(savedEvent);
    } catch (err) {
      console.error("Failed to create map click event", err);
    }

    isEdit.value = false;
    showModal.value = false;
    isAddMode.value = false;
    restoreMapDragPan();
    updateEventAreaDraggable();
    document.body.style.cursor = "default";
    mouseLoading.value.active = false;
  };

  const handleCircleDrawEnd = async (e: any) => {
    if (!circleDrawStart.value || !circleDrawPreview.value) return;

    const map = getMap();
    const center = circleDrawStart.value;
    const radius = map ? map.computeLength(center, e.coordinate) : 0;
    clearCircleDrawPreview();

    if (radius <= 0) return;

    await createEventFromMapClick(
      {
        ...e,
        coordinate: center,
      },
      radius,
    );
  };

  const handlePolygonDrawClick = async (e: any) => {
    const map = getMap();
    if (!map) return;

    const firstPoint = polygonDrawPoints.value[0];
    const isClosingClick =
      polygonDrawPoints.value.length >= 3 &&
      map.computeLength(firstPoint, e.coordinate) <= 20;

    if (isClosingClick) {
      const coordinates = [[...polygonDrawPoints.value, firstPoint]];
      clearPolygonDrawPreview();
      await createEventFromMapClick(
        {
          ...e,
          coordinate: firstPoint,
        },
        undefined,
        coordinates,
      );
      return;
    }

    polygonDrawPoints.value.push(e.coordinate);
    updatePolygonDrawPreview(e.coordinate);
  };

  const handleMapClick = async (e: any) => {
    if (!isAddMode.value || eventAreaType.value.code === "circle") return;

    if (eventAreaType.value.code === "polygon") {
      await handlePolygonDrawClick(e);
      return;
    }

    await createEventFromMapClick(e);
  };

  // 원 추가 모드 토글
  const toggleEventAreaAddMode = () => {
    isAddMode.value = !isAddMode.value;
    if (isAddMode.value && eventAreaType.value.code === "circle") {
      disableMapDragPan();
    } else {
      clearCircleDrawPreview();
      clearPolygonDrawPreview();
      restoreMapDragPan();
    }
    updateEventAreaDraggable();
    if (isAddMode.value) {
      document.body.style.cursor = "crosshair";
    } else {
      document.body.style.cursor = "default";
    }
  };

  const saveEvent = async () => {
    if (!newEvent.value.name.trim()) {
      alert("이벤트 이름을 입력해주세요.");
      return;
    }

    if (isEdit.value) {
      const index = eventList.value.findIndex(
        (c) => c.id === currentEditId.value,
      );
      console.log("index:", index);
      if (index !== -1) {
        const updatedEvent = {
          ...newEvent.value,
          radius: roundRadius(newEvent.value.radius),
        };
        eventList.value[index] = updatedEvent;
        updateEvent(updatedEvent);
        await syncEventWithApi(updatedEvent, "PUT");
      }
    }
    closeEventModal();
    if (isAddMode.value) toggleEventAreaAddMode();
  };

  // 원 좌표 업데이트
  const updateCircleCoordinates = async (
    circleId: string,
    coordinates: any,
  ) => {
    // const circle = nEvents.value.find((c: any) => c.id === circleId);
    // if (circle) {
    //   circle.center = {
    //     x: coordinates.x,
    //     y: coordinates.y,
    //   };

    const result: any = await $fetch(`${API_EVENT_AREA_BASE_URL}`, {
      method: "PUT",
      body: {
        id: circleId,
        center: {
          x: coordinates?.x || 0,
          y: coordinates?.y || 0,
        },
        coordinates: coordinates,
      },
    });
    // }
  };

  // 이벤트 영역 크기 업데이트 (원, 타원 대응)
  const updateEventAreaSize = async (
    eventId: string,
    size: { radius?: number; width?: number; height?: number },
  ) => {
    const event = eventList.value.find((event: any) => event.id === eventId);
    if (!event) return;

    if (size.radius !== undefined) {
      event.radius = roundRadius(size.radius);
    }
    if (size.width !== undefined) {
      event.width = size.width;
      // 타원의 경우 width를 radius로도 동기화하여 UI 연동 (임시 방편)
      if (event.eventAreaType === "ellipse") event.radius = size.width;
    }
    if (size.height !== undefined) event.height = size.height;

    await $fetch("/api/eventareas", {
      method: "PUT",
      body: {
        id: eventId,
        ...size,
        radius: event.radius, // 보장된 radius 값 전송
      },
    });
  };

  const updateCircleIncomingEdges = async (
    eventId: string,
    edgeIds: string[],
    edgeIdsInside?: string[],
  ) => {
    const result: any = await $fetch(`${API_EVENT_AREA_BASE_URL}`, {
      method: "PUT",
      body: {
        id: eventId,
        blockedEdges: edgeIds,
        insideEdges: edgeIdsInside,
      },
    });
  };

  // 원 정보 표시
  const showCircleInfo = (event: any) => {};

  // 원 수정
  const editEvent = (event: any) => {
    stopAllEventAnimations();
    newEvent.value = {
      id: event.id,
      projectId: event.projectId,
      circleId: event.circleId + "",
      scenarioId: event.scenarioId,
      eventId: event.eventId,
      name: event.name,
      radius: event.radius,
      eventAreaType: event.eventAreaType,
      description: event.description,
      fillColor: event.fillColor,
      center: event.center,
      strokeColor: event.strokeColor,
      opacity: event.opacity,
      startDateTime: event.startDateTime,
      endDateTime: event.endDateTime,
      eventType: event.eventType,
      // blockedEdges: event.blockedEdges,
      // insideEdges: event.insideEdges,
    };
    currentEditId.value = event.id;
    isEdit.value = true;
    showModal.value = true;
  };

  // 원 삭제
  const deleteEvent = async (eventId: string | number | null | undefined) => {
    if (!eventId) {
      console.log("circleId is null or undefined");
      return;
    }

    eventList.value = eventList.value.filter(
      (nEvent: any) => nEvent.id !== eventId,
    );
    const nextHiddenEventIds = new Set(hiddenEventIds.value);
    nextHiddenEventIds.delete(eventId);
    hiddenEventIds.value = nextHiddenEventIds;

    eventAreaLayer.value
      ?.getGeometries()
      .filter((g) => g.properties.id === eventId)
      .forEach((g) => {
        eventAnimations.get(g)?.cancel();
        eventAnimations.delete(g);
        eventAnimationAreas.delete(g);
        eventAreaLayer.value?.removeGeometry(g);
      });

    try {
      const result = await $fetch(`${API_EVENT_AREA_BASE_URL}/${eventId}`, {
        method: "DELETE",
      });
    } catch (e) {
      console.log(e as Error);
    }
  };

  // 선택한 항목에 해당하는 지도상의 도형으로 이동
  const focusOnCircle = (eventInfo: any) => {
    const map = getMap();
    if (!map) {
      return;
    }
    let center = eventInfo.center;
    if (["circle", "ellipse"].includes(eventInfo.eventAreaType)) {
      center = eventInfo.center;
    } else if (eventInfo.eventAreaType === "polygon") {
      if (eventInfo.coordinates.length > 0) {
        center = eventInfo.coordinates[0][0];
      }
    }

    if (center) {
      map.animateTo({
        center: center,
      });
    }
  };

  const isEventVisible = (eventId: string | number | null | undefined) =>
    eventId !== null && eventId !== undefined && !hiddenEventIds.value.has(eventId);

  const toggleEventVisibility = (
    eventId: string | number | null | undefined,
  ) => {
    if (eventId === null || eventId === undefined) return;

    const shouldHide = isEventVisible(eventId);
    const nextHiddenEventIds = new Set(hiddenEventIds.value);
    if (shouldHide) nextHiddenEventIds.add(eventId);
    else nextHiddenEventIds.delete(eventId);
    hiddenEventIds.value = nextHiddenEventIds;

    eventAreaLayer.value
      ?.getGeometries()
      .filter((geometry) => geometry.properties.id === eventId)
      .forEach((geometry) => {
        if (shouldHide) {
          const area = eventAnimationAreas.get(geometry);
          if (area) stopEventAnimation(geometry, area);
          geometry.hide();
          return;
        }

        geometry.show();
        const area = eventAnimationAreas.get(geometry);
        if (area) startEventAnimation(geometry, area);
      });
  };

  // 모든 원 삭제
  const clearAllCircles = () => {
    if (confirm("모든 원형 구역을 삭제하시겠습니까?")) {
      eventList.value = [];
      hiddenEventIds.value = new Set();
      if (eventAreaLayer.value) {
        stopAllEventAnimations();
        eventAreaLayer.value.clear();
      }
      eventAnimationAreas.clear();
    }
  };

  const resetBlockedEdges = async () => {
    if (!confirm("모든 이벤트의 차단 도로 목록을 초기화하시겠습니까?")) return;

    isLoading.value = true;
    loadingMessage.value = "차단 목록 초기화 중...";
    await new Promise((resolve) => setTimeout(resolve, 0));
    try {
      const map = getMap();
      const edgeLayer: any = map?.getLayer("edges");
      if (edgeLayer) {
        edgeLayer.getGeometries().forEach((e: any) => {
          e.properties.IS_BLOCKED = false;
          e.updateSymbol({ lineColor: "gray", lineWidth: 2 }).config({
            arrowStyle: "none",
          });
        });
      }

      // 모든 이벤트의 차단 목록 초기화
      for (const event of eventList.value) {
        await updateCircleIncomingEdges(event.id + "", [], []);
        // event.blockedEdges = [];
        // event.insideEdges = [];
      }
    } catch (error) {
      console.error("Failed to reset blocked edges:", error);
    } finally {
      isLoading.value = false;
      loadingMessage.value = "";
    }
  };

  // 모달 닫기
  const closeEventModal = () => {
    showModal.value = false;
    isEdit.value = false;
    currentEditId.value = null;
    newEvent.value = createDefaultEvent();
    startAllEventAnimations();
  };

  function toggleEventLayer() {
    if (eventAreaLayer.value) {
      if (eventAreaLayer.value.isVisible()) {
        stopAllEventAnimations();
        eventAreaLayer.value.hide();
        isEventLayerHide.value = true;
      } else {
        eventAreaLayer.value.show();
        isEventLayerHide.value = false;
        startAllEventAnimations();
      }
    }
  }

  const isEventLayerHide = ref<boolean>(false);
  onUnmounted(() => {
    stopAllEventAnimations();
    eventAnimationAreas.clear();
  });
  // setTimeout(() => {
  initializeLayer();
  // }, 2000);

  return {
    showModal,
    isEdit,
    isAddMode,
    eventList,
    currentEditId,
    newEvent,
    eventAreaModes,
    eventAreaType,
    incomingEdges,
    handleMapClick,
    handleCircleDrawStart,
    handleCircleDrawMove,
    handleCircleDrawEnd,
    saveCircle: saveEvent,
    editCircle: editEvent,
    deleteCircle: deleteEvent,
    updateCircle: updateEvent,
    updateCircleCoordinates,
    updateEventAreaSize,
    showCircleInfo,
    focusOnCircle,
    isEventVisible,
    toggleEventVisibility,
    endEventAreaEditing,
    toggleEventAreaAddMode,
    closeEventModal,
    clearAllCircles,
    initializeLayer,
    resetBlockedEdges,
    toggleEventLayer,
    isEventLayerHide,
    selectedEventArea: readonly(selectedEventArea),
    selectedEventPosition: readonly(selectedEventPosition),
    closeSelectedEventArea,
    runSelectedEventAction,
  };
};
