<template>
  <div class="signal-editor shadow-2xl bg-slate-900/95 backdrop-blur-xl border-l border-slate-800/60 w-full text-slate-100 h-full flex flex-col overflow-hidden">
    <!-- Scrollable Content -->
    <div class="flex-1 overflow-y-auto p-2 custom-scrollbar">
      <!-- Header -->
      <div v-if="nodeId" class="flex justify-between items-center border-b border-slate-800/60 pb-2">
        <div class="flex items-center gap-1">
          <div class="flex items-center gap-1">
            <span class="w-1 h-4 bg-indigo-300"></span>
            <span class="text-sm font-bold text-slate-300">
              {{ node.properties.NODE_NAME || '이름없음' }}
            </span>
            <span class="text-sm font-bold text-slate-400 font-mono">
              ({{ nodeId }})
            </span>
          </div>
        </div>
      </div>

      <label class="flex items-center gap-2 mb-4 text-sm font-bold text-slate-200">
        <input v-model="signalEnabled" type="checkbox" class="accent-indigo-500" />
        신호 교차로 (isTL)
      </label>

      <!-- Stats Info (Modernized) -->
      <div class="mb-6 grid grid-cols-2 gap-3 text-[11px] font-bold">
        <div class="flex items-center gap-3 bg-slate-800/40 p-3 rounded-2xl border border-slate-700/30 shadow-inner">
          <div class="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
            <i class="pi pi-map-marker text-indigo-400 text-xs"></i>
          </div>
          <div class="flex flex-col">
            <span class="text-slate-500 uppercase tracking-widest text-[9px]">Type</span>
            <span class="text-slate-200 text-sm">{{ armCount }}지형 교차로</span>
          </div>
        </div>
        <div v-if="signalEnabled" class="flex items-center gap-3 bg-slate-800/40 p-3 rounded-2xl border border-slate-700/30 shadow-inner">
          <div class="w-8 h-8 rounded-xl bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
            <i class="pi pi-info-circle text-emerald-400 text-xs"></i>
          </div>
          <div class="flex flex-col">
            <span class="text-slate-500 uppercase tracking-widest text-[9px]">Recommendation</span>
            <span class="text-slate-200 text-sm">{{ phaseCountRecommendation }}현시 신호</span>
          </div>
        </div>
      </div>

      <!-- Connection Tools -->
      <div class="grid grid-cols-2 gap-3 mb-8">
        <button v-if="currentConnections.length === 0"
                @click="handleAutoGenerateConnections"
                class="col-span-2 flex items-center justify-center gap-2 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-black transition-all shadow-lg shadow-indigo-600/20 mb-1 active:scale-95">
          <i class="pi pi-plus-circle"></i>
          커넥션 자동 생성
        </button>
        <template v-if="signalEnabled && confirmAutoGenerate">
          <div class="flex gap-2">
            <button
              @click="confirmAutoGen()"
              class="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all border bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 active:scale-95 shadow-lg shadow-emerald-600/20"
            >
              <i class="pi pi-check"></i> Yes
            </button>
            <button
              @click="cancelAutoGen()"
              class="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all border bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-white active:scale-95"
            >
              <i class="pi pi-times"></i> No
            </button>
          </div>
        </template>
        <button
          v-else-if="signalEnabled"
          @click="confirmAutoGenerate = true"
          :class="[
                  'flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all border',
                  currentConnections.length === 0 ? 'bg-slate-800/50 text-slate-600 border-slate-700/50 cursor-not-allowed' : 'bg-slate-800 text-amber-500 border-amber-500/30 hover:bg-amber-500/10 active:scale-95 shadow-lg shadow-amber-500/5'
                ]"
          :disabled="currentConnections.length === 0">
          <i class="pi pi-bolt"></i>
          신호 자동 생성
        </button>
        <template v-if="confirmDeleteAll">
          <div class="flex gap-2">
            <button
              @click="confirmDelete()"
              class="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all border bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-500 active:scale-95 shadow-lg shadow-emerald-600/20"
            >
              <i class="pi pi-check"></i> Yes
            </button>
            <button
              @click="cancelDelete()"
              class="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all border bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-white active:scale-95"
            >
              <i class="pi pi-times"></i> No
            </button>
          </div>
        </template>
        <button
          v-else
          @click="confirmDeleteAll = true"
          :class="[
                  'flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold transition-all border',
                  currentConnections.length === 0 ? 'bg-slate-800/50 text-slate-600 border-slate-700/50 cursor-not-allowed' : 'bg-slate-800 text-rose-500 border-rose-500/30 hover:bg-rose-500/10 active:scale-95 shadow-lg shadow-rose-500/5'
                ]"
          :disabled="currentConnections.length === 0"
        >
          <i class="pi pi-trash"></i>
          모든 커넥션 제거
        </button>
      </div>

      <!-- Phases List -->
      <button
        v-if="!signalEnabled"
        @click="addSignal"
        :disabled="currentConnections.length === 0"
        class="w-full mb-4 py-3 px-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded-2xl text-xs font-bold transition-all"
      >
        <i class="pi pi-plus-circle"></i> 신호 추가
      </button>
      <div v-if="signalEnabled" class="space-y-4 mb-4">
        <div v-for="(phase, pIdx) in phases" :key="pIdx"
            @click="signalStore.setSelectedPhaseIndex(pIdx)"
            class="flex flex-col gap-4 p-4 bg-slate-800/40 hover:bg-slate-800/60 border border-slate-700/40 rounded-2xl transition-all group cursor-pointer relative"
            :class="{ '!border-indigo-500/50 bg-indigo-500/5 shadow-xl shadow-indigo-500/10': selectedPhaseIndex === pIdx }">

          <!-- Active Glow Background -->
          <div v-if="selectedPhaseIndex === pIdx" class="absolute inset-0 bg-indigo-500/5 rounded-2xl pointer-events-none blur-xl"></div>

          <!-- Phase Info Row -->
          <div class="relative z-10 flex justify-between items-center">
            <div class="flex items-center gap-1 uppercase">
              <div class="flex items-center justify-center w-7 h-7 rounded-lg text-xs font-black shadow-lg shadow-indigo-500/20"
                    :class="selectedPhaseIndex === pIdx ? 'bg-indigo-600 text-white animate-pulse' : 'bg-slate-700 text-slate-300'">
                {{ pIdx + 1 }}
              </div>
            </div>

            <div class="flex items-center gap-2">
              <!-- Offset Input -->
              <div class="flex items-center gap-1 ">
                <span class="text-xs font-black text-slate-500 uppercase">Offset</span>
                <input type="number" v-model.number="phases[pIdx].offset"
                  min="0" max="255" placeholder="0"
                  @click.stop
                  @input="updateStorePhases"
                  class=" w-8 h-6 bg-slate-900/60 border border-slate-700/30 rounded-lg text-xs text-slate-200 text-center font-mono"
                />
              </div>
              <!-- Duration Input -->
              <div class="flex items-center gap-1">
                <span class="text-xs font-black text-slate-500 uppercase">Duration</span>
                <input
                  type="number" v-model.number="phases[pIdx].duration"
                  min="1" max="255" placeholder="90"
                  @click.stop
                  @input="updateStorePhases"
                  class="w-8 h-6 bg-slate-900/60 border border-slate-700/30 rounded-lg text-xs text-slate-200 text-center font-mono"
                />
              </div>
              <button
                @click.stop="deletePhase(pIdx)"
                v-if="phases.length > 1"
                class="w-7 h-7 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 shadow-lg shadow-rose-500/5"
              >
                <i class="pi pi-trash text-xs"></i>
              </button>
            </div>
          </div>
          <!-- Signal Grid -->
          <div class="relative z-10 flex flex-wrap gap-2 p-3 bg-slate-900/60 rounded-xl border border-slate-700/30">
            <div v-for="(char, sIdx) in ((phases[pIdx]?.state) || '')" :key="sIdx"
                  @click.stop="cycleSignal(pIdx, sIdx)"
                  @mouseover="highlightedConnectorIndex = sIdx"
                  @mouseout="highlightedConnectorIndex = null"
                  class="flex flex-col items-center gap-1.5 group/dot">
              <span class="text-[9px] font-black text-slate-500 font-mono leading-none">#{{ sIdx }}</span>
              <div class="w-5 h-5 flex items-center justify-center rounded-lg font-mono text-[10px] font-black cursor-pointer transition-all hover:scale-125 active:scale-95 shadow-lg border border-white/5"
                  :class="[getSignalColor(char), { 'ring-2 ring-yellow-400 ring-offset-1 ring-offset-slate-900 scale-110': highlightedConnectorIndex === sIdx }]">
                {{ char.toUpperCase() }}
              </div>
            </div>
            <div v-if="!phases[pIdx] || !phases[pIdx].state || phases[pIdx].state.length === 0" class="text-[10px] text-slate-500 italic py-1 px-2">
              연결된 링크가 없습니다.
            </div>
          </div>
        </div>

        <!-- Add Phase Button -->
        <button
          @click="addPhase"
          class="w-full py-4 border-2 border-dashed border-slate-800 rounded-2xl text-slate-500 hover:border-indigo-500 hover:text-indigo-400 hover:bg-indigo-500/5 transition-all flex items-center justify-center gap-2 text-sm font-black active:scale-[0.98]"
        >
          <i class="pi pi-plus-circle"></i>
          새로운 PHASE 추가
        </button>
      </div>
    </div>

    <!-- Fixed Footer Actions -->
    <div class="p-6 pt-4 border-t border-slate-800/60 bg-slate-900/98 backdrop-blur-md z-20">
      <div class="flex gap-2">
        <button v-if="!confirmReset" @click="save" class="py-1.5 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all shadow-lg shadow-emerald-600/20 active:scale-95">
          <i class="pi pi-check"></i> 저장
        </button>
        <template v-if="confirmReset">
          <span class="self-center text-xs text-slate-400">노드 정보를 초기화 합니다</span>
          <button
            @click="confirmRemove()"
            class="py-1.5 px-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
          >
            <i class="pi pi-check"></i> Yes
          </button>
          <button
            @click="cancelRemove()"
            class="py-1.5 px-2 bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 hover:text-white rounded-xl text-xs font-black transition-all active:scale-95"
          >
            <i class="pi pi-times"></i> No
          </button>
        </template>
        <button
          v-else
          @click="confirmReset = true"
          class="py-1.5 px-2 bg-slate-800 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white rounded-xl text-xs font-black transition-all active:scale-95"
        >
          <i class="pi pi-trash"></i> 초기화
        </button>
        <button v-if="!confirmReset" @click="$emit('close', 'signal')" class="py-1.5 px-2 bg-slate-800 text-slate-400 border border-slate-700 hover:bg-slate-700 hover:text-white rounded-xl text-xs font-black transition-all active:scale-95">
          <i class="pi pi-times"></i> 닫기
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { useSignalStore } from '~/store/signal';
import { storeToRefs } from 'pinia';

const props = defineProps({
  node: Object,
  connections: {
    type: Array,
    default: () => []
  },
  deleteAllConnections: {
    type: Function,
    required: true
  },
  generateAutoSignals: {
    type: Function,
    required: true
  },
  autoGenerateConnections: {
    type: Function,
    required: true
  }
});

const signalStore = useSignalStore();
const { savedPhases, selectedPhaseIndex, currentConnections, highlightedConnectorIndex } = storeToRefs(signalStore);

function handleAutoGenerateConnections() {
  props.autoGenerateConnections(props.node);
}

const confirmAutoGenerate = ref(false);

function confirmAutoGen() {
  props.generateAutoSignals(props.node);
  confirmAutoGenerate.value = false;
}

function cancelAutoGen() {
  confirmAutoGenerate.value = false;
}

const confirmDeleteAll = ref(false);

function confirmDelete() {
  props.deleteAllConnections();
  confirmDeleteAll.value = false;
}

function cancelDelete() {
  confirmDeleteAll.value = false;
}

const confirmReset = ref(false);

function confirmRemove() {
  remove();
  confirmReset.value = false;
}

function cancelRemove() {
  confirmReset.value = false;
}

onMounted(() => {
  console.log("SignalEditor mounted for Node:", props.node?.NODE_ID);
});

const emit = defineEmits(['close', 'save', 'delete']);


const nodeId = computed(() => props.node?.NODE_ID);
const signalEnabled = computed({
  get: () => signalStore.signalEditingEnabled,
  set: (value) => { signalStore.signalEditingEnabled = value; },
});

function addSignal() {
  signalEnabled.value = true;
}

const nodeName = computed(() => props.node?.properties.NODE_NAME);

// Determine the number of unique links connected to this node
const armCount = computed(() => {
  const conns = props.connections || [];
  if (conns.length === 0) return 0;
  const links = new Set();
  conns.forEach(c => {
    links.add(c.from);
    links.add(c.to);
  });
  return Math.floor(links.size/2);
});

const phaseCountRecommendation = computed(() => {
  const count = armCount.value;
  if (count <= 3) return 3;
  if (count === 4) return 4;
  return 4;
});

const phases = ref([]);
const lastProcessedNodeId = ref(null);

function updateStorePhases() {
  signalStore.setSavedPhases([...phases.value]);
}

  // Sync phases with connections and saved data
  watch(() => [props.node, props.connections, savedPhases.value, signalEnabled.value], ([newNode, newConns, newSaved, enabled]) => {

    if (!newNode) {
      phases.value = [];
      lastProcessedNodeId.value = null;
      return;
    }

    // If node changed, reset phases to force re-initialization
    if (newNode.NODE_ID !== lastProcessedNodeId.value) {
      phases.value = [];
      lastProcessedNodeId.value = newNode.NODE_ID;
    }

    if (!enabled) {
      phases.value = [];
      return;
    }

    const len = newConns?.length || 0;

    // 1. If we have saved phases, use them
    if (newSaved && newSaved.length > 0) {
      // Normalize: support both old string[] and new Phase[] format
      phases.value = newSaved.map(p => {
        const state = typeof p === 'string' ? p : (p.state || '');
        const offset = typeof p === 'string' ? 0 : (p.offset ?? 0);
        const duration = typeof p === 'string' ? 90 : (p.duration ?? 90);
        const adjusted = state.length < len ? state + 'r'.repeat(len - state.length) : state.substring(0, len);
        return { state: adjusted, offset, duration };
      });
      return;
    }

    // 2. Otherwise generate defaults
    const initialCount = phaseCountRecommendation.value;
    if (phases.value.length === 0) {
      phases.value = Array.from({ length: initialCount }, () => ({ state: 'r'.repeat(len), offset: 0, duration: 90 }));
      updateStorePhases();
    }
  }, { immediate: true, deep: true });

function addPhase() {
  phases.value.push({ state: 'r'.repeat(props.connections.length), offset: 0, duration: 90 });
  updateStorePhases();
}

function deletePhase(idx) {
  if (phases.value.length > 1) {
    phases.value.splice(idx, 1);
    updateStorePhases();
    // Adjust selected index if it's now out of bounds
    if (signalStore.selectedPhaseIndex >= phases.value.length) {
      signalStore.setSelectedPhaseIndex(phases.value.length - 1);
    }
  }
}

function cycleSignal(pIdx, sIdx) {
  const phaseObj = phases.value[pIdx] || { state: 'r'.repeat(props.connections.length), offset: 0, duration: 90 };
  const phaseStr = phaseObj.state;
  const char = (phaseStr[sIdx] || 'r').toLowerCase();
  let nextChar = 'g';
  if (char === 'g') nextChar = 'r';
  else nextChar = 'g';

  phases.value[pIdx] = { ...phaseObj, state: phaseStr.substring(0, sIdx) + nextChar + phaseStr.substring(sIdx + 1) };
  updateStorePhases();
}

function getSignalColor(char) {
  const c = char?.toLowerCase();
  if (c === 'r') return 'bg-rose-500 shadow-[0_0_12px_rgba(244,63,94,0.4)] text-white';
  if (c === 'g') return 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)] text-white';
  if (c === 'y') return 'bg-yellow-500 shadow-[0_0_12px_rgba(16,185,129,0.4)] text-white';
  return 'bg-slate-700 text-slate-500';
}

function save() {
  console.log(props.node)
  emit('save', {
    nodeId: nodeId.value,
    nodeName: nodeName.value,
    crossName: nodeName.value,
    signalEnabled: signalEnabled.value,
    isTL: signalEnabled.value,
    phases: phases.value,
    connections: props.connections
  });
}

function remove() {
  emit('delete', nodeId.value);
}
</script>

<style scoped>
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

/* 크롬, 사파리, 엣지, 오페라 */
input::-webkit-outer-spin-button,
input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

/* 파이어폭스 */
input[type=number] {
  -moz-appearance: textfield;
}

</style>
