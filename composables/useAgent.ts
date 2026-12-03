import * as maptalks from "maptalks";
import { useToast } from "primevue/usetoast";

import {
  calculateAreaWeightedCentroid,
  createRegularPolygon,
} from "../utils/maputils";

import type { Agent } from "~/server/services/lowdb";
import { useContextStore } from "~/store/context";

let newAgent = ref<Agent>({
  scenarioId: "",
  eventId: "",
  name: "에이전트",
  description: "에이전트 설명",
  volume: 100,
  duration: 3000,
  start: {},
  end: {},
  startTime: "09:00",
  endTime: "12:00",
});

// 에이전트 경로 스타일
const AGENT_ARC_DEGREE = 0;

const agentSymbol = () => ({
  lineColor: "#ff3399",
  lineWidth: 6,
  lineDasharray: [10, 5],
  lineOpacity: 0.8,
});

const agentLabelSymbol = () => ({
  textFill: "#ff3399",
  textSize: 20,
  textHaloFill: "#000000",
  textHaloRadius: 5,
  textWeight: "bold",
  textFaceName: "sans-serif",
  // textHorizontalAlignment: "middle",
  // textVerticalAlignment: "middle",
  textIgnorePlacement: true,
  textHaloOpacity: 0.9,
});

const config = useRuntimeConfig();
const API_AGENT_AREA_BASE_URL = config.public.API_AGENT_AREA_BASE_URL;
const API_AGENTS_BASE_URL = config.public.API_AGENTS_BASE_URL;

export const useAgent = () => {
  const contextStore = useContextStore();

  const { scenarioId: currentScenarioId, eventId: currentEventId } =
    storeToRefs(contextStore);

  const toast = useToast();
  const isAddMode = ref(false);

  const showModal = ref(false);
  const isEdit = ref(false);
  const currentEditId = ref(null);
  const agents = ref<Agent[]>([]);
  const isSelectingOrigin = ref(false);
  const isSelectingDestination = ref(false);

  const startElement = ref<any>(null);
  const endElement = ref<any>(null);
  const agentStartAreas = ref<any[]>([]);

  const { getMap } = useMap();

  const agentLayer = ref<maptalks.VectorLayer | null>(null);
  const areaLayer = ref<maptalks.VectorLayer | null>(null);
  let arcLabelMap: maptalks.Map | null = null;

  const agentAreaType = ref({ name: "원", code: "circle" });
  const isStartAreaAddMode = ref(false);
  const isArrivalAreaAddMode = ref(false);
  const areaCircleDrawStart = ref<any>(null);
  const areaCircleDrawPreview = ref<maptalks.Circle | null>(null);
  const areaCircleDrawGuide = ref<maptalks.LineString | null>(null);
  const areaCircleDrawRadiusLabel = ref<maptalks.Label | null>(null);
  const areaPolygonDrawPoints = ref<any[]>([]);
  const areaPolygonDrawPreview = ref<maptalks.LineString | null>(null);
  const areaPolygonDrawStartHandle = ref<maptalks.Marker | null>(null);
  const previousAreaDragPan = ref<boolean | null | undefined>(null);

  const isCircleAreaDrawing = () =>
    agentAreaType.value.code === "circle" &&
    (isStartAreaAddMode.value || isArrivalAreaAddMode.value);

  const isPolygonAreaDrawing = () =>
    agentAreaType.value.code === "polygon" &&
    (isStartAreaAddMode.value || isArrivalAreaAddMode.value);

  const syncAreaMapDragPan = () => {
    const map = getMap();
    if (!map) return;

    if (isCircleAreaDrawing()) {
      if (previousAreaDragPan.value === null) {
        previousAreaDragPan.value = map.options.dragPan;
        map.options.dragPan = false;
      }
      return;
    }

    if (previousAreaDragPan.value !== null) {
      map.options.dragPan = previousAreaDragPan.value;
      previousAreaDragPan.value = null;
    }
  };

  const clearAreaCircleDrawPreview = () => {
    areaCircleDrawPreview.value?.remove();
    areaCircleDrawGuide.value?.remove();
    areaCircleDrawRadiusLabel.value?.remove();
    areaCircleDrawPreview.value = null;
    areaCircleDrawGuide.value = null;
    areaCircleDrawRadiusLabel.value = null;
    areaCircleDrawStart.value = null;
  };

  const getAreaCircleDrawLabelCoordinate = (coordinate: any) => ({
    x: (areaCircleDrawStart.value.x + coordinate.x) / 2,
    y: (areaCircleDrawStart.value.y + coordinate.y) / 2,
  });

  const clearAreaPolygonDrawPreview = () => {
    areaPolygonDrawPreview.value?.remove();
    areaPolygonDrawStartHandle.value?.remove();
    areaPolygonDrawPreview.value = null;
    areaPolygonDrawStartHandle.value = null;
    areaPolygonDrawPoints.value = [];
  };

  watch(
    () => agentAreaType.value.code,
    () => {
      clearAreaCircleDrawPreview();
      clearAreaPolygonDrawPreview();
      syncAreaMapDragPan();
    },
  );

  const getArcLabelCoordinate = (
    map: maptalks.Map,
    start: number[],
    end: number[],
    arcDegree: number,
  ) => {
    const startPoint = map.coordinateToContainerPoint(
      new maptalks.Coordinate(start[0], start[1]),
    );
    const endPoint = map.coordinateToContainerPoint(
      new maptalks.Coordinate(end[0], end[1]),
    );
    const dx = endPoint.x - startPoint.x;
    const dy = endPoint.y - startPoint.y;
    const distance = Math.hypot(dx, dy);
    const angle = (Math.abs(arcDegree) * Math.PI) / 180;
    const sinHalfAngle = Math.sin(angle / 2);

    if (!distance || !sinHalfAngle) {
      return new maptalks.Coordinate(
        (start[0] + end[0]) / 2,
        (start[1] + end[1]) / 2,
      );
    }

    const radius = distance / (2 * sinHalfAngle);
    const sagitta = radius * (1 - Math.cos(angle / 2));
    const direction = Math.sign(arcDegree) || 1;
    const midpoint = new maptalks.Point(
      (startPoint.x + endPoint.x) / 2 - (dy / distance) * sagitta * direction,
      (startPoint.y + endPoint.y) / 2 + (dx / distance) * sagitta * direction,
    );

    return map.containerPointToCoordinate(midpoint);
  };

  const syncAgentRouteLabels = () => {
    if (!arcLabelMap || !agentLayer.value) return;

    agentLayer.value
      .getGeometries()
      .filter((geometry: any) => geometry.properties?.type === "route-label")
      .forEach((label: any) => {
        label.setCoordinates(
          getArcLabelCoordinate(
            arcLabelMap as maptalks.Map,
            label.properties.start,
            label.properties.end,
            label.properties.arcDegree,
          ),
        );
      });
  };

  const setupAgentRouteLabelSync = (map: maptalks.Map) => {
    if (arcLabelMap === map) return;

    arcLabelMap?.off(
      "moveend zoomend rotateend pitchend",
      syncAgentRouteLabels,
    );
    arcLabelMap = map;
    arcLabelMap.on("moveend zoomend rotateend pitchend", syncAgentRouteLabels);
  };

  const alert = (msg: string) => {
    toast.add({
      severity: "warn",
      summary: "경고",
      detail: msg,
      life: 3000,
      group: "br",
    });
  };

  // 에이전트 시작 영역정보 추출
  function extractAreaData(g: any) {
    const type =
      g.properties.areaMode ||
      (g instanceof maptalks.Circle
        ? "circle"
        : g instanceof maptalks.Polygon
          ? "polygon"
          : "ellipse");
    return {
      id: g.getId(),
      center: g.getCenter(),
      radius: (g as any).getRadius ? (g as any).getRadius() : 0,
      width: (g as any).getWidth ? (g as any).getWidth() : 0,
      height: (g as any).getHeight ? (g as any).getHeight() : 0,
      coordinates: (g as any).getCoordinates
        ? (g as any).getCoordinates()
        : null,
      type: type,
      name: g.properties.name || "",
      role: g.properties.role || "start",
    };
  }

  function syncLocalAgentStartAreas() {
    const areaGeometries =
      areaLayer.value?.getGeometries().filter((g) => {
        return g.getId() ? true : false;
      }) || [];

    agentStartAreas.value = areaGeometries.map(extractAreaData);
  }

  async function saveAgentStartAreaDB(g: any) {
    const data = extractAreaData(g);
    syncLocalAgentStartAreas();
    try {
      await $fetch(API_AGENT_AREA_BASE_URL, {
        method: "POST",
        body: {
          ...data,
          scenarioId: currentScenarioId.value,
          eventId: currentEventId.value,
        },
      });
    } catch (err) {
      console.log(err);
    }
  }

  const toggleArrivalAreaAddMode = () => {
    isArrivalAreaAddMode.value = !isArrivalAreaAddMode.value;
    if (isArrivalAreaAddMode.value) {
      isAddMode.value = false;
      isStartAreaAddMode.value = false;
    }
    clearAreaCircleDrawPreview();
    clearAreaPolygonDrawPreview();
    syncAreaMapDragPan();
  };

  async function updateAgentStartAreaDB(g: any) {
    const data = extractAreaData(g);
    syncLocalAgentStartAreas();
    try {
      await $fetch(API_AGENT_AREA_BASE_URL, {
        method: "POST",
        body: {
          ...data,
          scenarioId: currentScenarioId.value,
          eventId: currentEventId.value,
        },
      });
    } catch (err) {
      console.log(err);
    }
  }

  async function deleteAgentStartArea(id: string) {
    if (areaLayer.value) {
      const g = areaLayer.value.getGeometryById(id);
      if (g) {
        areaLayer.value.removeGeometry(g);
        syncLocalAgentStartAreas();
        try {
          await $fetch(`${API_AGENT_AREA_BASE_URL}/${id}`, {
            method: "DELETE",
            body: {
              scenarioId: currentScenarioId.value,
              eventId: currentEventId.value,
            },
          });
        } catch (err) {
          console.log(err);
        }
      }
    }
  }

  function editAgentStartArea(id: string) {
    if (areaLayer.value) {
      const g = areaLayer.value.getGeometryById(id);
      if (g) {
        const newName = prompt(
          "영역 이름을 입력하세요:",
          g.properties.name || "",
        );
        if (newName !== null) {
          g.setProperties({ ...g.getProperties(), name: newName });
          const type = g.properties.areaMode;
          const text =
            newName ||
            (type === "circle"
              ? ((g as maptalks.Circle).getRadius() / 1000).toFixed(1) + "km"
              : type);
          g.setSymbol(agentAreaSymbol(text, g.properties.role || "start"));
          updateAgentStartAreaDB(g);
        }
      }
    }
  }

  function focusOnAgentStartArea(area: any) {
    const map = getMap();
    if (!map) return;
    map.animateTo(
      {
        center: [area.center.x, area.center.y],
        zoom: 15,
      },
      {
        duration: 1000,
      },
    );
  }

  function agentAreaSymbol(textName: string, role: string = "start") {
    const isArrival = role === "arrival";
    const color = isArrival ? "#f59e0b" : "#1bbc9b";
    return {
      textName: `${role}_${textName}`,
      textIgnoreEvent: true,
      lineColor: color,
      lineWidth: 2,
      polygonFill: color,
      polygonOpacity: 0.2,

      textPlacement: "center",
      textFill: color,
      textSize: 16,
      textWeight: "bold",
      textFaceName: "sans-serif",

      textHaloFill: "#ffffff",
      textHaloRadius: 2,
      textHaloOpacity: 0.9,
    };
  }

  async function createAgentArea(
    id: string,
    center: any,
    radius: number,
    areaMode: "circle" | "polygon" | "ellipse" = "circle",
    options: any = {},
  ) {
    const map = getMap();
    if (!map) {
      console.warn("Map is not ready!");
      return;
    }

    let geometry: maptalks.Geometry;

    if (areaMode === "polygon") {
      let coords = options.coordinates;
      if (!coords) {
        coords = [
          createRegularPolygon(
            new maptalks.Coordinate(center.x, center.y),
            radius || 1000,
            4,
            map.getProjection(),
            0,
          ),
        ];
      }
      geometry = new maptalks.Polygon(coords);
    } else if (areaMode === "ellipse") {
      const w = options.width || radius || 1000;
      const h = options.height || (radius ? radius * 0.5 : 500);
      geometry = new maptalks.Ellipse([center.x, center.y] as any, w, h);
    } else if (areaMode === "circle") {
      geometry = new maptalks.Circle([center.x, center.y] as any, radius);
    } else {
      console.warn("Unknown area mode - ", areaMode);
      return;
    }

    geometry.setProperties({
      type: "area",
      areaMode: areaMode,
      name: options.name || "",
      role: options.role || "start",
    });
    const label =
      options.name ||
      (radius / 1000).toFixed(1) +
        "km" +
        (areaMode !== "circle" ? ` [${areaMode}]` : "");
    geometry.setSymbol(agentAreaSymbol(label, options.role || "start"));
    geometry.setId(id);
    geometry.config({
      draggable: false,
      editable: true,
    });
    geometry.on("editstart", () => {
      geometry.updateSymbol({
        textName: null,
        polygonFill: "#FF9800",
        polygonOpacity: 0.3,
      });
    });

    geometry.on("editend", () => {
      let text = "";
      if (geometry?.getProperties()?.name) {
        text = geometry.getProperties()?.name;
      } else if (areaMode === "circle") {
        text =
          ((geometry as maptalks.Circle).getRadius() / 1000).toFixed(1) + "km";
      } else {
        text = areaMode;
      }
      geometry.setSymbol(
        agentAreaSymbol(text, geometry?.getProperties()?.role || "start"),
      );
      updateAgentStartAreaDB(geometry);
    });

    // geometry 변수명을 사용하도록 통일
    const updateRadiusText = () => {
      if (areaMode === "circle") {
        geometry.updateSymbol({
          textName:
            ((geometry as maptalks.Circle).getRadius() / 1000).toFixed(1) +
            "km",
        });
      }
    };

    geometry.on("shapechange", () => {
      updateRadiusText();
    });

    geometry.on("dblclick", (e: any) => {
      e.domEvent.stopPropagation();
      const isEditing = geometry.isEditing();
      if (isEditing) {
        geometry.endEdit();
      } else {
        geometry.startEdit();
      }
    });

    geometry.on("dragend", () => {
      updateAgentStartAreaDB(geometry);
    });

    geometry.on("mouseenter", () => {
      geometry.bringToFront();
      areaLayer.value?.bringToFront();
    });

    areaLayer.value?.addGeometry(geometry);
    if (options.isNew) {
      saveAgentStartAreaDB(geometry);
    } else {
      syncLocalAgentStartAreas();
    }
  }

  const getGeometryType = (
    selectedGeometry: any,
  ): "dong" | "link" | "area" | undefined => {
    if (selectedGeometry.properties.DONG_CD) {
      return "dong";
    } else if (selectedGeometry.properties.LINK_ID) {
      return "link";
    } else if (selectedGeometry.properties.type === "area") {
      return "area";
    }
  };

  function handleArrival(selectedGeometry: any) {
    // const shelter = geos.find((g) => g.properties.type === "shelter");
    // if (shelter) {
    console.log(selectedGeometry.properties.shelterId);
    if (selectedGeometry.properties.type === "shelter") {
      endElement.value = {
        id: selectedGeometry.properties.id,
        // type: selectedGeometry.properties.type,
        type: "shelter",
        name: selectedGeometry.properties.name,
        shelterId: selectedGeometry.properties.shelterId,
        shelterName: selectedGeometry.properties.shelterName,
        area: {
          type: "shelter",
          xxx: "yyy",
          id: selectedGeometry.properties.shelterId,
          center: selectedGeometry.getCenter(),
        },
      };
    } else if (selectedGeometry.properties.role === "arrival") {
      endElement.value = {
        id: selectedGeometry.properties.id,
        // type: selectedGeometry.properties.type,
        type: "area",
        name: selectedGeometry.properties.name,
        area: {
          id: selectedGeometry.getId(),
          center: selectedGeometry.getCenter(),
          type: "area",

          areaMode: selectedGeometry.properties.areaMode || "area",
          name: selectedGeometry.properties.name || "",
        },
      };
    }

    return;
  }

  function handleDeparture(selectedGeometry: any) {
    // 출발(영역, 동, 링크) 지정
    if (getGeometryType(selectedGeometry) === "dong") {
      const center = calculateAreaWeightedCentroid(selectedGeometry);
      const area = {
        center: center,
        coordinates: center,
        dongCode: selectedGeometry.properties.DONG_CD,
        dongName: selectedGeometry.properties.DONG_NM,
        linkId: selectedGeometry.properties.LINK_ID,
        type: "dong",
      };
      startElement.value = {
        type: "dong",
        area: area,
      };
    } else if (getGeometryType(selectedGeometry) === "link") {
      const type = "link";
    } else if (getGeometryType(selectedGeometry) === "area") {
      const area = {
        id: selectedGeometry.getId(),
        center: selectedGeometry.getCenter(),
        type: "area",
        areaMode: selectedGeometry.properties.areaMode || "circle",
        name: selectedGeometry.properties.name || "",
      };
      startElement.value = {
        type: "area",
        area: area,
      };
    }
  }

  // 지도 클릭 처리
  const handleMapClick = async (e: any) => {
    const map = getMap();
    if (!map) {
      console.warn("cannot get a maptalks map oject");
      return;
    }

    // 출발영역 추가 처리
    if (isStartAreaAddMode.value) {
      if (agentAreaType.value.code === "circle") return;
      if (agentAreaType.value.code === "polygon") {
        await handleAreaPolygonDrawClick(e);
        return;
      }
      const newId = currentScenarioId.value + "_" + Date.now();
      const mode = agentAreaType.value.code as "circle" | "polygon" | "ellipse";
      createAgentArea(newId, e.coordinate, 1000, mode, {
        isNew: true,
        role: "start",
      });
      return;
    }

    // 도착영역 추가 처리
    if (isArrivalAreaAddMode.value) {
      if (agentAreaType.value.code === "circle") return;
      if (agentAreaType.value.code === "polygon") {
        await handleAreaPolygonDrawClick(e);
        return;
      }
      const newId = currentScenarioId.value + "_arrival_" + Date.now();
      const mode = agentAreaType.value.code as "circle" | "polygon" | "ellipse";
      createAgentArea(newId, e.coordinate, 1000, mode, {
        isNew: true,
        role: "arrival",
      });
      return;
    }

    if (!isAddMode.value) {
      return;
    }

    const layerShelter = findLayer("shelters") || map.getBaseLayer();
    const layerDong = findLayer("dong") || map.getBaseLayer();
    const layerEdge = findLayer("edges") || map.getBaseLayer();
    const layerArea = findLayer("agentAreas") || map.getBaseLayer();

    let layers = [];
    if (startElement.value) {
      // 도착지 선택 모드일 때는 대피소만
      layers = [layerShelter, layerArea];
    } else {
      // 출발지 선택 모드일 때는 현재 모드에 따라
      layers = [layerDong, layerArea];
    }

    map.identify(
      {
        coordinate: e.coordinate, // 클릭한 좌표
        layers: layers, // geometry를 검색할 레이어
      },
      async function (geometries) {
        if (geometries.length === 0) {
          alert("영역을 다시 선택하세요.");
          return;
        }

        const geometry = geometries[0];

        if (startElement.value) {
          // 도착(영역, 대피소) 지정
          handleArrival(geometry);
          // 출발(영역, 행정동, 링크) 지정
        } else {
          handleDeparture(geometry);
        }
      },
    );
  };

  const handleAreaCircleDrawStart = (e: any) => {
    if (!isCircleAreaDrawing()) return;

    const map = getMap();
    if (!map) return;

    syncAreaMapDragPan();
    clearAreaCircleDrawPreview();
    areaCircleDrawStart.value = e.coordinate;
    const role = isArrivalAreaAddMode.value ? "arrival" : "start";
    areaCircleDrawPreview.value = new maptalks.Circle(
      e.coordinate,
      0,
    ).setSymbol({
      ...agentAreaSymbol("", role),
      textName: "",
      polygonOpacity: 0.15,
    });
    const color = agentAreaSymbol("", role).lineColor;
    areaCircleDrawGuide.value = new maptalks.LineString([
      e.coordinate,
      e.coordinate,
    ]).setSymbol({
      lineColor: color,
      lineWidth: 2,
      lineDasharray: [6, 4],
    });
    areaCircleDrawRadiusLabel.value = new maptalks.Label(
      "반지름 0.00 km",
      e.coordinate,
      {
        textSymbol: {
          textFaceName: "sans-serif",
          textFill: "#ffffff",
          textSize: 13,
          textHaloFill: "#111827",
          textHaloRadius: 2,
        },
      },
    );

    if (!areaLayer.value) {
      areaLayer.value = new maptalks.VectorLayer("agentAreas", []).addTo(map);
    }
    areaLayer.value.addGeometry([
      areaCircleDrawPreview.value,
      areaCircleDrawGuide.value,
      areaCircleDrawRadiusLabel.value,
    ]);
  };

  const handleAreaCircleDrawMove = (e: any) => {
    if (!areaCircleDrawStart.value || !areaCircleDrawPreview.value) return;

    const map = getMap();
    if (!map) return;

    const radius = map.computeLength(areaCircleDrawStart.value, e.coordinate);
    areaCircleDrawPreview.value.setRadius(radius);
    areaCircleDrawGuide.value?.setCoordinates([
      areaCircleDrawStart.value,
      e.coordinate,
    ]);
    areaCircleDrawRadiusLabel.value?.setCoordinates(
      getAreaCircleDrawLabelCoordinate(e.coordinate),
    );
    areaCircleDrawRadiusLabel.value?.setContent(
      `반지름 ${(radius / 1000).toFixed(2)} km`,
    );
  };

  const handleAreaCircleDrawEnd = async (e: any) => {
    if (!areaCircleDrawStart.value || !areaCircleDrawPreview.value) return;

    const map = getMap();
    const center = areaCircleDrawStart.value;
    const radius = map ? map.computeLength(center, e.coordinate) : 0;
    const role = isArrivalAreaAddMode.value ? "arrival" : "start";
    clearAreaCircleDrawPreview();

    if (radius <= 0) return;

    const newId =
      currentScenarioId.value +
      (role === "arrival" ? "_arrival_" : "_") +
      Date.now();
    await createAgentArea(newId, center, radius, "circle", {
      isNew: true,
      role,
    });
  };

  const createAreaPolygon = async (coordinates: any, role: string) => {
    const newId =
      currentScenarioId.value +
      (role === "arrival" ? "_arrival_" : "_") +
      Date.now();
    await createAgentArea(newId, coordinates[0][0], 0, "polygon", {
      coordinates,
      isNew: true,
      role,
    });
  };

  const updateAreaPolygonDrawPreview = (coordinate: any) => {
    const map = getMap();
    if (!map || areaPolygonDrawPoints.value.length === 0) return;

    const coordinates = [...areaPolygonDrawPoints.value, coordinate];
    if (areaPolygonDrawPreview.value) {
      areaPolygonDrawPreview.value.setCoordinates(coordinates);
      return;
    }

    const role = isArrivalAreaAddMode.value ? "arrival" : "start";
    const color = agentAreaSymbol("", role).lineColor;
    areaPolygonDrawPreview.value = new maptalks.LineString(
      coordinates,
    ).setSymbol({
      lineColor: color,
      lineWidth: 3,
      lineDasharray: [8, 4],
    });
    areaPolygonDrawStartHandle.value = new maptalks.Marker(
      areaPolygonDrawPoints.value[0],
      {
        symbol: {
          markerType: "ellipse",
          markerWidth: 28,
          markerHeight: 28,
          markerFill: color,
          markerFillOpacity: 0.9,
          markerLineColor: "#ffffff",
          markerLineWidth: 3,
        },
      },
    );
    areaPolygonDrawStartHandle.value.on("click", async (e: any) => {
      e.domEvent?.stopPropagation();
      if (areaPolygonDrawPoints.value.length < 3) return;

      const firstPoint = areaPolygonDrawPoints.value[0];
      const polygonCoordinates = [[...areaPolygonDrawPoints.value, firstPoint]];
      clearAreaPolygonDrawPreview();
      await createAreaPolygon(polygonCoordinates, role);
    });

    if (!areaLayer.value) {
      areaLayer.value = new maptalks.VectorLayer("agentAreas", []).addTo(map);
    }
    areaLayer.value.addGeometry([
      areaPolygonDrawPreview.value,
      areaPolygonDrawStartHandle.value,
    ]);
  };

  const handleAreaPolygonDrawClick = async (e: any) => {
    if (!isPolygonAreaDrawing()) return;

    const map = getMap();
    if (!map) return;

    const firstPoint = areaPolygonDrawPoints.value[0];
    const isClosingClick =
      areaPolygonDrawPoints.value.length >= 3 &&
      map.computeLength(firstPoint, e.coordinate) <= 20;

    if (isClosingClick) {
      const polygonCoordinates = [[...areaPolygonDrawPoints.value, firstPoint]];
      const role = isArrivalAreaAddMode.value ? "arrival" : "start";
      clearAreaPolygonDrawPreview();
      await createAreaPolygon(polygonCoordinates, role);
      return;
    }

    areaPolygonDrawPoints.value.push(e.coordinate);
    updateAreaPolygonDrawPreview(e.coordinate);
  };

  // 에이전트 추가 모드 토글
  const toggleAddMode = () => {
    isAddMode.value = !isAddMode.value;
    if (isAddMode.value) {
      isStartAreaAddMode.value = false;
      isSelectingOrigin.value = true;
      isSelectingDestination.value = false;
      startElement.value = null;
      endElement.value = null;
      // visibleAgents.value = true;
      // visibleAgentStartAreas.value = true;
    } else {
      isSelectingOrigin.value = false;
      isSelectingDestination.value = false;
    }
  };

  const toggleAreaAddMode = () => {
    isStartAreaAddMode.value = !isStartAreaAddMode.value;
    if (isStartAreaAddMode.value) {
      isAddMode.value = false;
      isArrivalAreaAddMode.value = false;
    }
    clearAreaCircleDrawPreview();
    clearAreaPolygonDrawPreview();
    syncAreaMapDragPan();
  };

  // 도착지 선택 모드 시작
  const startDestinationSelection = () => {
    isSelectingOrigin.value = false;
    isSelectingDestination.value = true;
    document.body.style.cursor = "crosshair";
  };

  // 에이전트 저장
  const saveAgent = async () => {
    if (!newAgent.value.name.trim()) {
      alert("에이전트 이름을 입력해주세요.");
      return;
    }

    if (isEdit.value) {
      const index = agents.value.findIndex(
        (a: any) => a.id === currentEditId.value,
      );

      const founds = agents.value[index] as Agent;

      if (index !== -1) {
        const updatedAgent = {
          ...founds,
          name: newAgent.value.name,
          volume: newAgent.value.volume,
          description: newAgent.value.description,
          startTime: newAgent.value.startTime,
          endTime: newAgent.value.endTime,
          duration: newAgent.value.duration,
        };

        const result: any = await $fetch(
          `${API_AGENTS_BASE_URL}/${updatedAgent.id}`,
          {
            method: "PUT",
            body: updatedAgent,
          },
        );

        if (result) {
          agents.value[index] = updatedAgent;
          updateAgent(updatedAgent);
          closeModal();
        }
      }
      return;
    }

    try {
      const body = {
        scenarioId: newAgent.value.scenarioId,
        eventId: newAgent.value.eventId,
        name: newAgent.value.name,
        volume: newAgent.value.volume,
        duration: newAgent.value.duration,
        description: newAgent.value.description,
        start: {
          ...startElement.value.area,
        },
        end: {
          ...endElement.value.area,
        },
        startTime: newAgent.value.startTime,
        endTime: newAgent.value.endTime,
      };

      const result: any = await $fetch(API_AGENTS_BASE_URL, {
        method: "POST",
        body: {
          ...body,
          scenarioId: currentScenarioId.value,
          eventId: currentEventId.value,
        },
      });

      if (!result) {
        toast.add({
          severity: "error",
          summary: "에러",
          detail: "에이전트 저장에 실패했습니다.",
          life: 3000,
          group: "br",
        });
        return;
      }
      const agent = {
        id: result.id,
        ...body,
      };

      agents.value.push(agent);
      addAgentToMap(agent);
    } catch (e) {
      console.log(e);
    }

    closeModal();

    if (isAddMode.value) {
      toggleAddMode();
    }
  };

  function findLayer(layerName: string) {
    const map = getMap();
    return map?.getLayer(layerName);
  }

  const getAgentStartType = (agent: any) => agent?.start?.type;
  const getAgentEndType = (agent: any) => agent?.end?.type;

  const findAgentStart = (agent: any) => {
    const edgeLayer: any = findLayer("edges");
    const agentStartAreaLayer: any = findLayer("agentAreas");
    const dongLayer: any = findLayer("dong");

    let geometry;
    const agentStartType = getAgentStartType(agent);
    if (agentStartType === "link") {
      geometry = edgeLayer
        .getGeometries()
        .find((g: any) => g.properties.LINK_ID === agent.start?.linkId);
    }

    if (agentStartType === "dong") {
      geometry = dongLayer
        .getGeometries()
        .find((g: any) => g?.properties?.DONG_CD === agent.starg?.dongCode);
    }

    if (agentStartType === "area") {
      geometry = agentStartAreaLayer
        .getGeometries()
        .find((g: any) => g.getId() === agent.start?.id);
    }
    return geometry;
  };

  const findAgentEnd = (agent: any) => {
    const shelterLayer: any = findLayer("shelters");
    const agentStartAreaLayer: any = findLayer("agentAreas");

    let geometry;
    const agentEndType = getAgentEndType(agent);
    if (agentEndType === "shelter") {
      geometry = shelterLayer
        .getGeometries()
        .find((g: any) => g.properties.shelterId === agent.end?.shelterId);
    }

    if (agentEndType === "area") {
      geometry = agentStartAreaLayer
        .getGeometries()
        .find((g: any) => g.getId() === agent.end.id);
    }

    return geometry;
  };

  // 에이전트를 지도에 추가
  const addAgentToMap = async (agent: any) => {
    const map = getMap();
    if (!map) {
      return;
    }

    let startLoc = [agent.start?.center?.x, agent.start?.center?.y];
    let endLoc = [agent.end?.center?.x, agent.end?.center?.y];

    const startPoint = new maptalks.Circle(startLoc, 5, {
      properties: {
        agentId: agent.id,
      },
    });

    const endPoint = new maptalks.Circle(endLoc, 5, {
      properties: {
        agentId: agent.id,
      },
    });

    const agentConnectorLine = new maptalks.ArcConnectorLine(
      startPoint,
      endPoint,
      {
        arcDegree: AGENT_ARC_DEGREE,
        showOn: "always",
        arrowStyle: "classic",
        arrowPlacement: "vertex-last",

        symbol: agentSymbol(),
        properties: {
          agentId: agent.id,
          type: "route",
          name: agent.name,
        },
      },
    );

    agentConnectorLine.on("mouseenter", () => {
      agentLayer.value?.bringToFront();
      // agentConnectorLine.bringToFront();
    });

    const agentLabel = new maptalks.Label(
      `${agent.volume}(대)`,
      getArcLabelCoordinate(map, startLoc, endLoc, AGENT_ARC_DEGREE),
      {
        textSymbol: agentLabelSymbol(),
        properties: {
          agentId: agent.id,
          type: "route-label",
          start: startLoc,
          end: endLoc,
          arcDegree: AGENT_ARC_DEGREE,
        },
      },
    );
    agentLayer.value?.addGeometry([
      startPoint,
      endPoint,
      agentConnectorLine,
      agentLabel,
    ]);
  };

  // 에이전트 업데이트
  const updateAgent = (agent: any) => {
    // 기존 지도 요소들 제거 후 다시 추가
    removeAgentFromMap(agent.id);
    addAgentToMap(agent);
  };

  // 지도에서 에이전트 제거
  const removeAgentFromMap = (agentId: string) => {
    // console.log("removeAgentFromMap:", agentId);
    // const agentGeometries = layer.value
    //   ?.getGeometries()
    //   .filter((g) => g.properties?.agentId === agentId);
    const routeGeometries = agentLayer.value
      ?.getGeometries()
      .filter((g) => g.properties?.agentId === agentId);

    // agentGeometries?.forEach((g) => layer.value?.removeGeometry(g));
    routeGeometries?.forEach((g) => agentLayer.value?.removeGeometry(g));
  };

  // 에이전트 수정
  const editAgent = (agent: any) => {
    newAgent.value = {
      scenarioId: agent.scenarioId,
      eventId: agent.eventId,
      name: agent.name,
      volume: agent.volume,
      duration: agent.duration,
      description: agent.description,
      startTime: agent.startTime,
      endTime: agent.endTime,
      start: {},
      end: {},
    };
    currentEditId.value = agent.id;
    isEdit.value = true;
    showModal.value = true;
  };

  // 에이전트 삭제
  const deleteAgent = async (agentId: string | number | undefined | null) => {
    if (!agentId) {
      console.warn("agent id is missed");
      return;
    }

    if (confirm(agentId + "이 에이전트를 삭제하시겠습니까?")) {
      agents.value = agents.value.filter((a: any) => a.id !== agentId);
      removeAgentFromMap(agentId + "");

      await $fetch(`${API_AGENTS_BASE_URL}`, {
        method: "DELETE",
        query: {
          agentId: agentId,
        },
      });
    }
  };

  // 특정 에이전트로 포커스
  const focusOnAgent = (agent: any) => {
    const area = agent.start;
    const map = getMap();
    if (!map) return;
    map.animateTo(
      {
        center: [area.center.x, area.center.y],
        zoom: 15,
      },
      {
        duration: 1000,
      },
    );
  };

  // 모든 에이전트 삭제
  const clearAllAgents = () => {
    if (confirm("모든 에이전트를 삭제하시겠습니까?")) {
      agents.value = [];
      // if (layer.value) {
      //   layer.value.clear();
      // }
      if (agentLayer.value) {
        agentLayer.value.clear();
      }
    }
  };

  // 모달 닫기
  const closeModal = () => {
    showModal.value = false;
    isEdit.value = false;
    currentEditId.value = null;
    isSelectingOrigin.value = false;
    isSelectingDestination.value = false;
    newAgent.value = {
      scenarioId: "",
      eventId: "",
      name: "에이전트",
      description: "에이전트 설명",
      volume: 100,
      duration: 300,
      start: {},
      end: {},
      startTime: "09:00",
      endTime: "12:00",
    };
  };

  // 레이어 초기화
  const initializeLayer = async () => {
    const map = getMap();
    if (map && !areaLayer.value) {
      areaLayer.value = new maptalks.VectorLayer("agentAreas", [], {
        // hitDetect: false, // 레이어 레벨에서 픽셀 기반 감지를 끄고 수학적 감지 활성화
        forceRenderOnMoving: true,
      }).addTo(map);
      // areaLayer.value.hide();
    }

    if (map && !agentLayer.value) {
      agentLayer.value = new maptalks.VectorLayer("agents", []).addTo(map);
    }

    if (map) {
      setupAgentRouteLabelSync(map);
    }

    agents.value = [];
    agentLayer.value?.clear();
    areaLayer.value?.clear();
    agentLayer.value?.bringToFront();
    const loadedAreas: any = await $fetch(API_AGENT_AREA_BASE_URL, {
      method: "GET",
      query: {
        projectId: currentScenarioId.value,
        scenarioId: currentScenarioId.value,
        eventId: currentEventId.value,
      },
    });

    agentStartAreas.value = loadedAreas || [];

    loadedAreas.forEach((area: any) => {
      createAgentArea(
        area.id,
        area.center,
        area.radius,
        area.type || "circle",
        {
          width: area.width,
          height: area.height,
          coordinates: area.coordinates,
          name: area.name,
          role: area.role || "start",
        },
      );
    });

    const agentList = await $fetch<any[]>(`${API_AGENTS_BASE_URL}/`, {
      method: "GET",
      query: {
        projectId: currentScenarioId.value,
        scenarioId: currentScenarioId.value,
        eventId: currentEventId.value,
      },
    });

    agentList.forEach((agent) => {
      if (agent.eventId === currentEventId.value) {
        agents.value.push(agent);
        addAgentToMap(agent);
      }
    });
  };

  watch(currentEventId, (eventId) => {
    initializeLayer();
  });

  return {
    showModal,
    isEdit,
    isAddMode,
    isAreaAddMode: isStartAreaAddMode,
    isArrivalAreaAddMode,
    isSelectingOrigin,
    isSelectingDestination,
    agents,
    currentEditId,
    newAgent,
    startElement,
    endElement,
    agentAreaType,
    agentStartAreas,
    toggleAreaAddMode,
    toggleArrivalAreaAddMode,
    handleMapClick,
    handleAreaCircleDrawStart,
    handleAreaCircleDrawMove,
    handleAreaCircleDrawEnd,
    saveAgent,
    editAgent,
    deleteAgent,
    updateAgent,
    focusOnAgent,
    toggleAddMode,
    startDestinationSelection,
    closeModal,
    clearAllAgents,
    deleteAgentStartArea,
    editAgentStartArea,
    focusOnAgentStartArea,
    // setOriginType,
    // initializeLayer,
  };
};
