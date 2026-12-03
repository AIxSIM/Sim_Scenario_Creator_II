import * as maptalks from "maptalks";

import type { Shelter } from "~/server/services/lowdb";

const newShelter = ref<Shelter>({
  name: "대피소",
  capacity: 500,
  description: "대피소",
  coordinates: null,
  projectId: "",
  linkIds: [],
});

const config = useRuntimeConfig();
const API_SHERTERS_BASE_URL = config.public.API_SHELTERS_BASE_URL;

// 대피소 아이콘 SVG
const createShelterIcon = (color: string = "#ff4444", size: number = 32) => {
  const svgIcon = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}">
      <circle cx="12" cy="12" r="10" fill="white" stroke="${color}" stroke-width="2"/>
      <path d="M9 12h6v6H9z" fill="${color}"/>
      <path d="M7 10h10l-5-4z" fill="${color}"/>
      <circle cx="12" cy="8" r="1" fill="white"/>
    </svg>
  `;
  return "data:image/svg+xml;base64," + btoa(svgIcon);
};

// const config = useRuntimeConfig();
// const SCENARIO_BASE_URL = config.public.SCENARIO_BASE_URL;

export const useShelter = (toast: any, scenarioId: String) => {
  const isAddMode = ref(false);
  const showModal = ref(false);
  const isEdit = ref(false);
  const currentEditId = ref(null);
  const shelters = ref<Shelter[]>([]);

  const route = useRoute();

  const selectedSearchLinkRange = ref({ name: "10m", code: 10 });

  const currentProjectId = computed(() => route.params.id as string);

  // 다양한 대피소 타입별 아이콘
  const getShelterIcon = (capacity: number) => {
    if (capacity >= 1000) {
      return createShelterIcon("#ff0000", 36); // 대형 대피소 - 빨간색, 큰 사이즈
    } else if (capacity >= 500) {
      return createShelterIcon("#ff8800", 32); // 중형 대피소 - 주황색
    } else {
      return createShelterIcon("#ffaa00", 24); // 소형 대피소 - 노란색, 작은 사이즈
    }
  };

  // 레이어 초기화 및 기존 마커들 복원
  const initializeLayer = async () => {
    shelters.value = [];
    shelterLayer.value?.clear();

    const _shelters = await $fetch<Shelter[]>(`${API_SHERTERS_BASE_URL}`, {
      method: "GET",
      query: { scenarioId: scenarioId },
    });

    _shelters.forEach((shelter) => {
      if (shelter.coordinates) {
        const shelterCreate = {
          id: shelter.id,
          name: shelter.name,
          capacity: shelter.capacity || 0,
          description: shelter.description || "",
          coordinates: shelter.coordinates,
          created: new Date().toISOString(),
          projectId: shelter.projectId,
          linkIds: shelter.linkIds,
        };
        shelters.value.push(shelterCreate);
        addMarker(shelter);
      }
    });
  };

  // 마커를 레이어에 추가하는 함수 (중복 추가 방지)
  const addMarkerToLayer = (shelter: any) => {
    const existingMarker = shelterLayer.value
      ?.getGeometries()
      .find((g) => g.properties?.shelterId === shelter.id);

    if (existingMarker) {
      if (shelterLayer.value) {
        getMap()?.addLayer(shelterLayer.value);
      }
      return;
    }
  };

  async function addNewShelter(items: any[]) {
    for (let item of items) {
      const [name, capacity, x, y] = item;

      const edgeLayer: any = getMap()?.getLayer("edges");

      const rangeMeter = 100;

      const edges = edgeLayer.getGeometries() || [];
      const links = filterLineStringsInCircleAccurate(edges, x, y, rangeMeter);
      const linkIds = links.map((link: any) => link.properties.LINK_ID);

      // if (!links || links.length === 0) {
      //   console.log("가까운 링크 아이디를 찾을 수 없습니다.");
      //   return;
      // }

      newShelter.value = {
        projectId: scenarioId + "",
        name: name,
        description: name,
        capacity: capacity,
        coordinates: {
          x,
          y,
        },
        linkIds: linkIds,
      };
      isEdit.value = false;
      showModal.value = false;

      const result: any = await $fetch(API_SHERTERS_BASE_URL, {
        method: "POST",
        body: {
          projectId: newShelter.value.projectId,
          name: newShelter.value.name,
          capacity: newShelter.value.capacity,
          description: newShelter.value.description,
          coordinates: newShelter.value.coordinates,
          linkIds: newShelter.value.linkIds,
        },
      });

      console.log("result:", result);

      // 새 대피소 추가
      const shelter = {
        id: result.id,
        name: newShelter.value.name,
        capacity: newShelter.value.capacity || 0,
        description: newShelter.value.description || "",
        coordinates: newShelter.value.coordinates,
        projectId: result.projectId,
        linkIds: result.linkIds,
      };
      shelters.value.push(shelter);
      console.log("add new marker ", name);
      toast.add({
        severity: "success",
        summary: "Success",
        detail: `${name}이 추가되었습니다.`,
        life: 3000,
        group: "br",
      });
      addMarker(shelter);
    }
  }

  const { getMap, isMapReady } = useMap();
  const shelterLayer = ref<maptalks.VectorLayer | null>(null);

  // 지도 클릭 처리
  const handleMapClick = async (e: any) => {
    if (!isAddMode.value) {
      return;
    }

    toast.add({
      severity: "success",
      summary: "Success",
      detail: "근처 링크를 검색 중입니다.",
      life: 3000,
      group: "br",
    });

    // 링크 목록 조회

    const { x, y } = e.coordinate;

    const edgeLayer: any = getMap()?.getLayer("edges");

    const rangeMeter = Number(selectedSearchLinkRange.value.code);

    const edges = edgeLayer.getGeometries() || [];
    const links = filterLineStringsInCircleAccurate(edges, x, y, rangeMeter);
    const linkIds = links.map((link: any) => link.properties.LINK_ID);

    if (!links || links.length === 0) {
      toast.add({
        severity: "warn",
        summary: "실패",
        detail: "링크 근처에서 다시 선택하세요.",
        life: 3000,
        group: "br",
      });
      return;
    }

    newShelter.value = {
      projectId: currentProjectId.value,
      name: "대피소_",
      description: "대피소",
      capacity: 500,
      coordinates: e.coordinate,
      linkIds: linkIds,
    };
    isEdit.value = false;
    showModal.value = false;

    const result: any = await $fetch(API_SHERTERS_BASE_URL, {
      method: "POST",
      body: {
        projectId: newShelter.value.projectId,
        name: newShelter.value.name,
        capacity: newShelter.value.capacity,
        description: newShelter.value.description,
        coordinates: newShelter.value.coordinates,
        linkIds: newShelter.value.linkIds,
      },
    });

    // 새 대피소 추가
    const shelter = {
      id: result.id,
      name: newShelter.value.name,
      capacity: newShelter.value.capacity || 0,
      description: newShelter.value.description || "",
      coordinates: newShelter.value.coordinates,
      projectId: result.projectId,
      linkIds: result.linkIds,
    };
    shelters.value.push(shelter);

    addMarker(shelter);
  };

  // 대피소 추가 모드 토글
  const toggleAddMode = () => {
    isAddMode.value = !isAddMode.value;
    if (isAddMode.value) {
      // document.body.style.cursor = "crosshair";
    } else {
      document.body.style.cursor = "default";
    }
  };

  // 대피소 저장
  const saveShelter = async () => {
    if (!newShelter.value.name.trim()) {
      alert("대피소 이름을 입력해주세요.");
      return;
    }

    if (isEdit.value) {
      const index = shelters.value.findIndex(
        (s) => s.id === currentEditId.value,
      );
      if (index !== -1) {
        const updatedShelter = {
          ...shelters.value[index],
          name: newShelter.value.name,
          capacity: newShelter.value.capacity,
          description: newShelter.value.description,
        };
        shelters.value[index] = updatedShelter;

        updateMarker(updatedShelter);

        const result: any = await $fetch(API_SHERTERS_BASE_URL, {
          method: "PUT",
          body: {
            // projectId: newShelter.value.projectId,
            id: newShelter.value.id,
            name: newShelter.value.name,
            capacity: newShelter.value.capacity,
            description: newShelter.value.description,
            // coordinates: newShelter.value.coordinates,
            // linkIds: newShelter.value.linkIds,
          },
        });
      }
    }
    // else {
    //   try {
    //     const result: any = await $fetch("/api/envs", {
    //       method: "POST",
    //       body: {
    //         projectId: newShelter.value.projectId,
    //         name: newShelter.value.name,
    //         capacity: newShelter.value.capacity,
    //         description: newShelter.value.description,
    //         coordinates: newShelter.value.coordinates,
    //         linkIds: newShelter.value.linkIds,
    //       },
    //     });

    //     // 새 대피소 추가
    //     const shelter = {
    //       id: result.id,
    //       name: newShelter.value.name,
    //       capacity: newShelter.value.capacity || 0,
    //       description: newShelter.value.description || "",
    //       coordinates: newShelter.value.coordinates,
    //       projectId: result.projectId,
    //       linkIds: result.linkIds,
    //     };
    //     shelters.value.push(shelter);
    //     addMarker(shelter);
    //   } catch (e) {
    //     console.log(e);
    //   }
    // }

    closeModal();
    if (isAddMode.value) {
      toggleAddMode();
    }
  };

  // 마커 추가
  const addMarker = (shelter: any) => {
    if (!shelterLayer.value) {
      const map = getMap();
      if (map) {
        shelterLayer.value = new maptalks.VectorLayer("shelters", []).addTo(
          map,
        );
      }
    }

    const marker = new maptalks.Marker(shelter.coordinates, {
      symbol: {
        markerFile: getShelterIcon(shelter.capacity),
        textName: "{capacity}명",
        textFill: "#FFFF00", // 밝은 노란색으로 변경
        textSize: 20, // 텍스트 크기 증가
        textHaloFill: "#000000", // 검은색 후광으로 대비 강화
        textHaloRadius: 2, // 후광 반경 증가
        // textDx: -40,
        textDy: -40,
        textPadding: [8, 5, 8, 5],
        textFaceName: "sans-serif",
        textIgnorePlacement: true, // 이벤트를 통과시킴
        textPlacement: "center",
        textWeight: "bold",
        textHaloOpacity: 0.9,
      },
      properties: {
        shelterId: shelter.id,
        shelterName: shelter.name,
        name: shelter.name,
        capacity: shelter.capacity,
        description: shelter.description,
        linkIds: shelter.linkIds,
        coordinates: shelter.coordinates,
        type: "shelter",
      },
    });

    // 마커 이벤트 설정
    marker.on("click", (e: any) => {
      // e.domEvent.stopPropagation();
      showShelterInfo(shelter);
    });

    marker.on("mouseenter", () => {
      shelterLayer.value?.bringToFront();
      marker.bringToFront();
      marker.updateSymbol({
        markerFile: createShelterIcon("#0088ff"), // 호버 상태 - 파란색
      });
    });

    marker.on("mouseout", () => {
      marker.updateSymbol({
        markerFile: getShelterIcon(shelter.capacity),
      });
    });

    marker.config("draggable", true);
    marker.on("dragend", (e: any) => {
      updateShelterCoordinates(shelter.id, e.target.getCoordinates());
    });

    shelterLayer.value?.addGeometry(marker);

    if (shelterLayer.value) {
      getMap()?.addLayer(shelterLayer.value);
    }
  };

  // 마커 업데이트
  const updateMarker = (shelter: any) => {
    const markers: any[] =
      shelterLayer.value?.getGeometries().filter((g: any) => {
        return g.properties.shelterId === shelter.id;
      }) || [];

    const marker = markers[0];

    if (marker) {
      marker.properties.name = shelter.name;
      marker.properties.capacity = shelter.capacity;
      marker.properties.description = shelter.description;
      marker.updateSymbol({
        textName: marker.properties.capacity + "명",
      });
    }
  };

  // 대피소 좌표 업데이트
  const updateShelterCoordinates = async (
    shelterId: string,
    coordinates: any,
  ) => {
    const shelter = shelters.value.find((s: any) => s.id === shelterId);
    if (shelter) {
      shelter.coordinates = {
        x: coordinates.x,
        y: coordinates.y,
      };
    }

    const { x, y } = coordinates;

    const edgeLayer: any = getMap()?.getLayer("edges");
    const edges = edgeLayer.getGeometries() || [];
    const links = filterLineStringsInCircleAccurate(edges, x, y, 100);
    const linkIds = links.map((link: any) => link.properties.LINK_ID);

    const result: any = await $fetch(API_SHERTERS_BASE_URL, {
      method: "PUT",
      body: {
        id: shelterId,
        coordinates: coordinates,
        linkIds: linkIds,
      },
    });
  };

  // 대피소 정보 표시
  const showShelterInfo = (shelter: any) => {
    // console.log(JSON.stringify(shelter, null, 2));
  };

  // 대피소 수정
  const editShelter = (shelter: any) => {
    newShelter.value = {
      name: shelter.name,
      id: shelter.id,
      description: shelter.description,
      capacity: shelter.capacity,
      coordinates: shelter.coordinates,
      projectId: shelter.projectId,
      linkIds: shelter.linkIds,
    };
    currentEditId.value = shelter.id;
    isEdit.value = true;
    showModal.value = true;
  };

  // 대피소 삭제
  const deleteShelter = async (shelterId: string) => {
    // 배열에서 제거
    shelters.value = shelters.value.filter((s: any) => s.id !== shelterId);

    const results = shelterLayer.value
      ?.getGeometries()
      .filter((g) => g.properties.shelterId === shelterId);

    shelterLayer.value?.getGeometries().forEach((g) => {
      // console.log("삭제 대상:", g.properties.shelterId, shelterId);
      // console.log(g.properties);
    });

    results?.forEach((g) => {
      shelterLayer.value?.removeGeometry(g);
    });

    const result = await $fetch(API_SHERTERS_BASE_URL, {
      method: "DELETE",
      query: {
        shelterId: shelterId,
      },
    });
  };

  // 특정 대피소로 포커스
  const focusOnShelter = (shelter: any) => {
    if (getMap()) {
      getMap()?.animateTo(
        {
          center: shelter.coordinates,
          // zoom: 15,
        },
        {
          duration: 1000,
        },
      );
    }
  };

  // 모든 마커 삭제
  const clearAllMarkers = () => {
    if (confirm("모든 대피소를 삭제하시겠습니까?")) {
      shelters.value = [];
      if (shelterLayer.value) {
        shelterLayer.value.clear();
      }
    }
  };

  // 모달 닫기
  const closeModal = () => {
    showModal.value = false;
    isEdit.value = false;
    currentEditId.value = null;
    newShelter.value = {
      name: "",
      capacity: 0,
      description: "",
      coordinates: null,
      projectId: "",
      linkIds: [],
    };
  };

  function handleSheltersFile(e: any) {
    const file = e.target.files[0];
    if (!file) {
      console.warn("파일이 없습니다.");
      return;
    }

    const fileReader = new FileReader();
    fileReader.onload = async (e: any) => {
      const text = e.target.result;
      const value = text
        .trim()
        .split("\n")
        .map((line: any) => line.split(","))
        .filter((line: any) => line[0] !== "name");
      // inputKey.value++
      await addNewShelter(value);
    };
    fileReader.readAsText(file, "UTF-8");
  }

  return {
    showModal,
    isEdit,
    isAddMode,
    shelters,
    currentEditId,
    newShelter,
    selectedSearchLinkRange,
    handleMapClick,
    saveShelter,
    editShelter,
    deleteShelter,
    updateMarker,
    updateShelterCoordinates,
    showShelterInfo,
    focusOnShelter,
    toggleAddMode,
    closeModal,
    clearAllMarkers,
    initializeLayer, // 레이어 초기화 함수 추가
    addNewShelter,
    handleSheltersFile,
  };
};
