<template>
  <div :key="edgeId" class="edge-editor shadow-2xl bg-slate-900/95 backdrop-blur-xl border-l border-slate-800/60 w-full text-slate-100 h-full flex flex-col overflow-hidden">
    <!-- Scrollable Content -->
    <div class="flex-1 overflow-y-auto p-2 custom-scrollbar">
      <!-- Header -->
      <div v-if="edgeId" class="flex flex-col items-center- gap-1 border-b border-slate-800/60 pb-2">

          <!-- <h2 class="text-sm font-black text-white flex items-center gap-1">
            링크 -
          </h2> -->
          <div class="flex gap-1">
            <span class="w-1 h-4 bg-indigo-300"></span>
            <span class="text-xs font-black">
              {{ edgeData.ROAD_NAME || '이름없음' }}
            </span>
            <span class="text-xs font-black text-orange-400">
              ({{ edgeId }})
            </span>
          </div>
          {{ currentLinkType }}
          <div class="flex-1">
            <div class="mt-2 flex flex-wrap items-center gap-1.5">
              <span
                v-for="linkType in linkTypeOptions"
                :key="linkType.value"
                :class="[
                  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-black transition-colors',
                  currentLinkType === linkType.value
                    ? linkType.activeClass
                    : 'border-slate-700/60 bg-slate-800/40 text-slate-500',
                ]"
              >
                {{ linkType.label }}

              </span>
            </div>
          </div>
      </div>

      <!-- Edge Info Card -->
      <div class="mb-4 space-y-3">
        <div class="grid grid-cols-2 gap-3">
          <div class="flex flex-col gap-1 p-2 bg-slate-800/40 rounded-lg border border-slate-700/30 shadow-inner">
            <span class="text-[9px] font-black uppercase text-slate-500 tracking-widest">From Node</span>
            <span class="text-xs font-mono font-bold text-indigo-400">{{ edgeData.F_NODE }}</span>
          </div>
          <div class="flex flex-col gap-1 p-2 bg-slate-800/40 rounded-lg border border-slate-700/30 shadow-inner">
            <span class="text-[9px] font-black uppercase text-slate-500 tracking-widest">To Node</span>
            <span class="text-xs font-mono font-bold text-indigo-400">{{ edgeData.T_NODE }}</span>
          </div>
        </div>
      </div>

      <!-- LANES Editor -->
      <div class="mb-4 p-5 bg-indigo-500/5 rounded-lg border border-indigo-500/20 shadow-lg shadow-indigo-500/5 relative overflow-hidden group">
        <div class="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all"></div>

        <div class="relative z-10 flex items-center justify-between mb-4">
          <h3 class="text-xs font-black uppercase tracking-wide text-indigo-300 flex items-center gap-2">
            <FontAwesomeIcon icon="fa-solid fa-lines-leaning" />
            차로 수 (LANES)
          </h3>
          <span class="px-2 py-0.5 bg-indigo-500 text-white text-[9px] font-black rounded-full shadow-lg shadow-indigo-500/20 uppercase">Required</span>
        </div>

        <div class="relative z-10 flex items-center gap-4">
          <div class="flex-1 flex items-center justify-between bg-slate-900/80 px-5 py-4 rounded-2xl border border-slate-700/50 shadow-inner">
            <button
              @click="decrementLanes"
              class="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 active:scale-90 transition-all border border-slate-700/50 shadow-lg"
            >
              <i class="pi pi-minus font-bold"></i>
            </button>

            <div class="flex flex-col items-center">
              <span v-if="props.edge?._original" class="font-black text-slate-400 leading-none"> Original lanes: {{ props.edge?._original?.LANES }}</span>
              <span class="text-3xl font-black text-white font-mono leading-none">{{ localLanes }}</span>
              <span class="text-[9px] font-black text-indigo-400 uppercase tracking-tighter mt-1">Lanes Total</span>
            </div>

            <button
              @click="incrementLanes"
              class="w-12 h-12 flex items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white active:scale-90 transition-all shadow-xl shadow-indigo-600/30"
            >
              <i class="pi pi-plus font-bold"></i>
            </button>
          </div>
        </div>
      </div>
      <!-- LANES Editor -->
      <div class="mb-4 p-5 bg-indigo-500/5 rounded-lg border border-indigo-500/20 shadow-lg shadow-indigo-500/5 relative overflow-hidden group">
        <div class="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all"></div>

        <div class="relative z-10 flex items-center justify-between mb-4">
          <h3 class="text-xs font-black uppercase tracking-wide text-yellow-300 flex items-center gap-2">
            <FontAwesomeIcon icon="fa-solid fa-lines-leaning" />
            가변 차로 수 (LANES)
          </h3>
        </div>

        <div class="relative z-10 flex items-center gap-4" v-if="currentLinkType === 'normal' || currentLinkType === 'variable'">
          <div class="flex-1 flex items-center justify-between bg-slate-900/80 px-5 py-4 rounded-2xl border border-slate-700/50 shadow-inner">
            <button
              @click="decrementVariableLanes"
              class="w-12 h-12 flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 active:scale-90 transition-all border border-slate-700/50 shadow-lg"
            >
              <i class="pi pi-minus font-bold"></i>
            </button>

            <div class="flex flex-col items-center">
              <span v-if="isOneway" class="text-3xl font-black text-white font-mono leading-none">{{ localLanes * 2 }}</span>
              <span v-else-if="isBlocked" class="text-3xl font-black text-white font-mono leading-none">0</span>
              <span v-else-if="isVariableLane" class="text-3xl font-black text-white font-mono leading-none">{{ variableLanes }}</span>
              <span v-else class="text-3xl font-black text-white font-mono leading-none">{{ localLanes }}</span>
              <span class="text-[9px] font-black text-indigo-400 uppercase tracking-tighter mt-1">Lanes Total</span>
            </div>

            <button
              @click="incrementVariableLanes"
              class="w-12 h-12 flex items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white active:scale-90 transition-all shadow-xl shadow-indigo-600/30"
            >
              <i class="pi pi-plus font-bold"></i>
            </button>
          </div>
        </div>
        <div v-else class="text-xs text-slate-400">
          설정불가 - 일반차로 또는 가변차로만 설정 가능
        </div>
      </div>

      <!-- Additional Properties -->
      <div class="mb-4 space-y-3">
        <div class="flex justify-between items-center px-1">
          <h3 class="text-xs font-black uppercase tracking-[0.2em] text-slate-500">Other Properties</h3>
          <span class="flex items-center gap-1.5 text-[9px] font-bold text-slate-600 bg-slate-800/80 px-2 py-1 rounded-lg border border-slate-700/50">
            <i class="pi pi-lock text-[8px]"></i> READ ONLY
          </span>
        </div>
        <div class="max-h-48 overflow-y-auto custom-scrollbar pr-2 space-y-2">
          <div v-for="(val, key) in filterProps(edgeData)" :key="key"
              class="flex justify-between items-center p-3 bg-slate-800/30 rounded-xl text-[11px] border border-slate-700/20 hover:bg-slate-800 transition-colors">
            <span class="text-slate-500 font-bold font-mono tracking-tight">{{ key }}</span>
            <span class="text-slate-300 font-mono font-bold">{{ val }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Fixed Footer Actions -->
    <div class="p-6 pt-4 border-t border-slate-800/60 bg-slate-900/98 backdrop-blur-md z-20">
      <div class="flex gap-2">
        <button @click="save" class="flex items-center justify-center gap-2 py-1.5 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all shadow-lg shadow-emerald-600/20 active:scale-95">
          <i class="pi pi-check"></i> 저장
        </button>
        <button @click="initEdge" class="flex items-center justify-center gap-2 py-1.5 px-2 bg-slate-800 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white rounded-xl text-xs font-black transition-all active:scale-95">
          <i class="pi pi-refresh"></i> 초기화
        </button>
        <button @click="$emit('close', 'edge')" class="flex items-center justify-center gap-2 py-1.5 px-2 bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 hover:text-white rounded-xl text-xs font-black transition-all active:scale-95">
          <i class="pi pi-times"></i> 닫기
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { ref, computed, watch, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useContextStore } from '~/store/context';

const props = defineProps({
  edge: {
    type: Object,
    required: true,
  },
});

const config = useRuntimeConfig();
const API_ACCESSCONTROLS_BASE_URL = config.public.API_ACCESSCONTROLS_BASE_URL;
const API_ONEWAYS_BASE_URL = config.public.API_ONEWAYS_BASE_URL;


const contextStore = useContextStore();
const { scenarioId, eventId } = storeToRefs(contextStore);
const onewayLinkIds = ref(new Set());
const onewayBlockedLinkIds = ref(new Set());
const blockedLinkIds = ref(new Set());

const isOneway = computed(() =>
  props.edge?.LINK_ID && onewayLinkIds.value.has(props.edge.LINK_ID),
);

const isOnewayBlocked = computed(() =>
  props.edge?.LINK_ID && onewayBlockedLinkIds.value.has(props.edge.LINK_ID),
);

const isBlocked = computed(() =>
  props.edge?.LINK_ID && blockedLinkIds.value.has(props.edge.LINK_ID),
)



const isVariableLane = computed(() => localLanes.value != variableLanes.value)

const currentLinkType = computed(() => {
  if (isOneway.value) return 'oneway';
  if (isOnewayBlocked.value) return 'oneway-blocked';
  if (isBlocked.value) return 'blocked';
  if (isVariableLane.value) return 'variable';
  return 'normal';
});

const linkTypeOptions = [
  {
    value: 'oneway',
    label: '⬅️ 일방통행',
    activeClass: 'border-cyan-500/40 bg-cyan-600/20 text-cyan-300',
  },
  {
    value: 'oneway-blocked',
    label: '⬅️🚫 일방통행 제한',
    activeClass: 'border-cyan-500/40 bg-cyan-600/20 text-cyan-300',
  },
  {
    value: 'blocked',
    label: '🚫 진입통제',
    activeClass: 'border-red-500/40 bg-red-600/20 text-white',
  },
  {
    value: 'variable',
    label: '✏️ 가변차로',
    activeClass: 'border-yellow-500/40 bg-yellow-600/20 text-yellow-200',
  },
  {
    value: 'normal',
    label: '일반차로',
    activeClass: 'border-gray-500/40 bg-gray-600/20 text-slate-200',
  },
];

const emit = defineEmits(['close', 'save', 'delete', 'lane-change', 'init-edge']);

const edgeData = computed(() => props.edge || {});
const edgeId = computed(() => edgeData.value.LINK_ID);

const localLanes = ref(props.edge.LANES);
const variableLanes = ref(props.edge.VARIABLE_LANES || props.edge.LANES);

function toLinkIdSet(value) {
  if (Array.isArray(value)) {
    return new Set(
      value.flatMap((link) => {
        if (typeof link === 'string') return [link];
        return typeof link?.linkId === 'string' ? [link.linkId] : [];
      }),
    );
  }

  if (value && typeof value === 'object') {
    return new Set(
      Object.values(value).flatMap((pair) =>
        typeof pair?.linkId === 'string' ? [pair.linkId] : [],
      ),
    );
  }

  return new Set();
}



async function loadLinkStates() {
  if (!scenarioId.value || !eventId.value) return;

  try {
    const [oneway, accessControl] = await Promise.all([
      $fetch(`${API_ONEWAYS_BASE_URL}/${scenarioId.value}`, {
        method: 'GET',
        query: {
          scenarioId: scenarioId.value,
          eventId: eventId.value,
        },
      }),
      $fetch(`${API_ACCESSCONTROLS_BASE_URL}/scenario_01`, {
        method: 'GET',
        query: {
          scenarioId: scenarioId.value,
          eventId: eventId.value,
        },
      }),
    ]);

    onewayLinkIds.value = toLinkIdSet(oneway?.selectedLinks);
    onewayBlockedLinkIds.value = toLinkIdSet(oneway?.pairs);
    blockedLinkIds.value = toLinkIdSet(accessControl?.data?.inboundEdges || []);

    console.log('blocked link ids:', blockedLinkIds.value)
    console.log('current edge id:', props.edge.LINK_ID, isBlocked.value)
    console.log(props.edge?.LINK_ID && onewayBlockedLinkIds.value.has(props.edge.LINK_ID))
  } catch (error) {
    onewayLinkIds.value = new Set();
    onewayBlockedLinkIds.value = new Set();
    blockedLinkIds.value = [];
    console.warn('링크 상태 목록 조회 실패:', error);
  }
}

onMounted(loadLinkStates);

watch(() => props.edge, (newEdge) => {
  if (newEdge) {
    localLanes.value = parseInt(newEdge.LANES) || 1;
  }
}, { immediate: true });

function incrementLanes() {
  if (localLanes.value < 10) {
    localLanes.value++;
    emit('lane-change', localLanes.value);
  }
}

function decrementLanes() {
  if (localLanes.value > 0) {
    localLanes.value--;
    emit('lane-change', localLanes.value);
  }
}

function incrementVariableLanes() {
  if (variableLanes.value < 10) {
    variableLanes.value++;
  }
}

function decrementVariableLanes() {
  if ((!isOneway.value || isBlocked.value) && variableLanes.value > 1) {
    variableLanes.value--;
  }
}


function filterProps(data) {
  const skip = ['LINK_ID', 'F_NODE', 'T_NODE', 'ROAD_NAME', 'LANES', 'newLink', 'IS_USER_ADDED'];
  const filtered = {};
  Object.keys(data).forEach(key => {
    if (!skip.includes(key) && typeof data[key] !== 'object') {
      filtered[key] = data[key];
    }
  });
  return filtered;
}

function save() {
  emit('save', {
    ...props.edge,
    LANES: localLanes.value,
    VARIABLE_LANES: variableLanes.value,
    IS_VARIABLE_LANES: localLanes.value !== variableLanes.value
  });
}

function initEdge() {
  emit('init-edge', edgeId.value);
}
</script>

<style scoped>
.edge-editor {
  min-height: 100%;
}
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(15, 23, 42, 0.1);
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(51, 65, 85, 0.5);
  border-radius: 10px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(71, 85, 105, 0.8);
}

/* PrimeVue overrides for dark theme */
:deep(.p-button.p-button-sm) {
  font-weight: 900;
  border-radius: 0.75rem;
}
</style>
