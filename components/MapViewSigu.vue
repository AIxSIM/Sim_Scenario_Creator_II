<template>
  <div>
    <div id="map_sigu" class="map" @wheel="onWheel"></div>
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-box">
        <p>지도 로딩 중...</p>
        <p>초기화 중입니다.</p>
      </div>
    </div>
    <!-- 선택된 지역 패널 -->
    <div
      class="absolute top-6 right-6 w-64 bg-slate-950/40 backdrop-blur-xl rounded-2xl border border-slate-700/50 shadow-[0_8px_32px_0_rgba(0,0,0,0.4)] overflow-hidden z-20 transition-all duration-300">
      <!-- 패널 헤더 -->
      <div class="px-4 py-3 bg-slate-800/50 border-b border-slate-700/50 flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]"></div>
          <span class="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Selected Area</span>
        </div>
        <span class="text-[10px] font-mono text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded leading-none">
          {{ selectedFeatures.length }}
        </span>
      </div>

      <!-- 리스트 레이아웃 -->
      <div class="p-3">
        <div v-if="selectedFeatures.length > 0" class="space-y-1.5 max-h-[300px] overflow-y-auto custom-scrollbar pr-1">
          <div v-for="feature in selectedFeatures" :key="feature.id"
            class="flex items-center justify-between p-2.5 bg-slate-900/60 rounded-xl border border-slate-800/50 group hover:border-indigo-500/30 transition-all">
            <div class="flex items-center gap-2">
              <span class="text-sm font-bold text-slate-200">{{ feature.properties.SIGUNGU_NM }}</span>
              <span class="text-sm font-mono text-slate-500 tracking-tighter">{{ feature.properties.SIGUNGU_CD }}</span>
            </div>
            <i class="pi pi-check-circle text-indigo-500/50 group-hover:text-indigo-400 transition-colors"></i>
          </div>
        </div>
        <div v-else class="py-10 flex flex-col items-center justify-center opacity-40">
          <i class="pi pi-map-marker text-2xl mb-2"></i>
          <p class="text-[11px] font-bold text-slate-400 uppercase tracking-widest">No Selection</p>
        </div>

        <!-- 하단 액션 버튼 -->
        <div class="mt-4">
          <button v-if="selectedFeatures.length > 0" @click="confirmSelection"
            class="w-full h-10 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-[11px] font-black uppercase tracking-widest transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer border-none">
            <i class="pi pi-check"></i>
            <span>Apply Changes</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as maptalks from 'maptalks'

import { createMap } from '~/mapeditor/map.manager.sigu'
import { useProjectSettings } from "~/composables/useProjectSettings";

const props = defineProps({
  mapId: String,
  scenarioId: String,
})

// 이벤트 정의
const emit = defineEmits<{
  (e: 'confirm-selection', features: any[]): void;
}>();

const map = ref<maptalks.Map | null>(null);
const selectedFeatures = ref<any[]>([]);
const isLoading = ref(true); // 로딩 상태 추가
const { loadScenarioInfo, currentScenario } = useProjectSettings()
const defaultSymbol = {
  lineColor: 'gray',
  lineWidth: 2,
  polygonOpacity: 0.1,
  polygonFill: '#0000ff',
};

const selectedSymbol = {
  lineColor: '#0e4030',
  lineWidth: 3,
  polygonFill: '#21c28f',
  polygonOpacity: 0.5,
};

function setupGeometry(geom: maptalks.Geometry) {
  geom.setId(geom.properties.SIGUNGU_CD)
  geom.setSymbol(defaultSymbol);

  geom.on("mouseenter", () => {
    if (geom.properties.selected) {
      return
    }
    geom.setSymbol({
      lineColor: "#34495e",
      lineWidth: 2,
      polygonFill: "blue",
      polygonOpacity: 0.3,
    });
  });

  geom.on("mouseout", () => {
    if (geom.properties.selected) {
      return
    }
    geom.setSymbol(defaultSymbol);
  });

  geom.on('click', () => {
    const id = geom.getId();
    if (selectedFeatures.value.some((f: any) => f.id === id)) {
      geom.setSymbol(defaultSymbol);
      geom.properties.selected = false;
      selectedFeatures.value = selectedFeatures.value.filter((f: any) => f.id !== id);
    } else {
      geom.properties.selected = true;
      geom.setSymbol(selectedSymbol);
      selectedFeatures.value.push({
        id,
        // properties: feature.properties,
        properties: geom.properties,
      });
    }
  });
}

const config = useRuntimeConfig()
const SCENARIO_BASE_URL = config.public.SCENARIO_BASE_URL
const API_SIGUNGU_BASE_URL = config.public.API_SIGUNGU_BASE_URL

onMounted(async () => {
  isLoading.value = true; // 로딩 시작
  try {
    map.value = createMap().map
    map.value.addLayer(new maptalks.VectorLayer('sigungu', {}));

    const sigungu: any = await $fetch(API_SIGUNGU_BASE_URL);

    const dongs = maptalks.GeoJSON.toGeometry(sigungu.features);
    await loadScenarioInfo()
    const scenario = currentScenario.value
    dongs.forEach((geom: maptalks.Geometry, index: number) => {
      setupGeometry(geom);
      scenario.regions?.forEach((region: any) => {
        if (geom.properties.SIGUNGU_CD === region.code) {
          geom.properties.selected = true
          geom.setSymbol(selectedSymbol);
          const id = geom.getId();
          selectedFeatures.value.push({
            id,
            properties: geom.properties,
          });
        }
      })
    });
    const layer = map.value.getLayer('sigungu') as maptalks.VectorLayer
    if (layer) {
      layer.addGeometry(dongs);
    }
  } catch (error) {
    console.error("Map initialization error:", error);
  } finally {
    isLoading.value = false; // 로딩 완료
  }
});

function onWheel(e: WheelEvent) {
  e.preventDefault();
  const delta = e.deltaY > 0 ? 1 : -1;
  if (delta > 0) {
    map.value?.zoomOut()
  } else {
    map.value?.zoomIn()
  }
}

// 확인 버튼 클릭 시 부모 컴포넌트로 선택된 피처 목록 전달
const confirmSelection = async () => {

  const regions = selectedFeatures.value.map((obj) => {
    return {
      code: obj.properties.SIGUNGU_CD,
      name: obj.properties.SIGUNGU_NM,
      nameEn: obj.properties.SIGUNGU_ENM,
    }
  })

  const result: any = await $fetch(`${SCENARIO_BASE_URL}/${props.scenarioId}`, {
    method: "PUT",
    body: {
      id: props.scenarioId,
      regions
    },
  });

  if (selectedFeatures.value.length > 0) {
    emit('confirm-selection', selectedFeatures.value);
  }
};

defineExpose({
});

</script>

<style scoped>
.map {
  height: calc(100vh - 130px);
}

.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(99, 102, 241, 0.3);
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(99, 102, 241, 0.5);
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(15, 23, 42, 0.8);
  backdrop-blur: sm;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}

.loading-box {
  background-color: rgba(30, 41, 59, 0.9);
  padding: 24px;
  border-radius: 20px;
  border: 1px border rgba(71, 85, 105, 0.5);
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3);
  text-align: center;
  color: white;
}
</style>
