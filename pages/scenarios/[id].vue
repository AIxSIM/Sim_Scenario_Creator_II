<template>
  <div class="flex min-h-[calc(100vh-60px)] p-1- bg-slate-50 relative">
    <MapView
      ref="mapview"
      class="flex-1"
      :mapId="mapId1"
      :scenarioId="scenarioId"
      :scenario="scenario"
      @open-region-selection="openRegionSelection"
    />

    <Drawer v-model:visible="visibleTop" position="full" :pt="{
      root: { class: 'w-[calc(100%)] h-[calc(100%)] !border-none shadow-2xl overflow-hidden' },
      header: { class: '!bg-slate-800 !text-slate-100 !p-8 !pb-4 flex items-center justify-between' },
      closeButton: { class: 'w-10 h-10 flex items-center justify-center rounded-2xl bg-slate-700/50 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 transition-all border border-slate-700/50 cursor-pointer active:scale-95 group' },
      content: { class: '!bg-slate-800 !p-8 !pt-0 h-full' },
      mask: { class: 'backdrop-blur-md bg-slate-950/60' }
    }">
      <template #header>
        <div class="flex items-center gap-4">
          <div
            class="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
            <i class="pi pi-map-marker text-xl"></i>
          </div>
          <div class="flex flex-col">
            <h2 class="text-2xl font-black text-white tracking-tighter uppercase italic">대상 <span
                class="text-indigo-500">지역</span> 선택</h2>
            <p class="text-xs text-slate-400 font-medium tracking-tight">시뮬레이션 대상 지역을 선택하세요.</p>
          </div>
        </div>
      </template>
      <div class="relative flex rounded-3xl overflow-hidden border border-slate-800 bg-slate-800 shadow-inner">
        <MapViewSigu
          ref="mapviewSigu"
          class="flex-1"
          :mapId="mapSelectionId"
          :scenarioId="scenarioId"
          @confirm-selection="handleConfirmSelection" />
        </div>
    </Drawer>

    <!-- 대상지역 선택뷰 보기 버튼 -->
    <!--
    <div class="absolute bottom-8 left-6 z-20">
      <button
        @click="visibleTop = !visibleTop"
        class="p-2 flex items-center gap-3 bg-slate-900 backdrop-blur-xl- hover:bg-slate-800 text-white rounded-2xl border border-slate-700/50"
      >
        <i class="pi pi-map-marker"></i>
      </button>
    </div>
    -->
  </div>
</template>

<script setup>

import { useContextStore } from "~/store/context";

definePageMeta({
  layout: "mylayout",
});

const visibleTop = ref(false);
const route = useRoute();
const mapId1 = ref("map-001");
const mapSelectionId = ref("map-002");

// const envId = ref("");
const receivedFeatures = ref([]);
const scenario = ref({});
const scenarioId = computed(() => route.params.id);


const mapview = ref(null)

const contextStore = useContextStore();
const config = useRuntimeConfig();

const SCENARIO_BASE_URL = config.public.SCENARIO_BASE_URL

const _scenario = await $fetch(`${SCENARIO_BASE_URL}/${scenarioId.value}`)

contextStore.setScenario(_scenario)

function handleConfirmSelection(features) {
  receivedFeatures.value = features;
  visibleTop.value = false;
  mapview.value.updateRegion(features)

  // const objects = features.map((f) => {
  //   return {
  //     code: f.properties.SIGUNGU_NM,
  //     name: f.properties.SIGUNGU_CD,
  //   };
  // });

  // projectRegions.value = objects;
}


function openRegionSelection() {
  visibleTop.value = true
}

</script>
