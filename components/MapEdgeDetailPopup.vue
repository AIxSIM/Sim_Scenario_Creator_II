// 선택된 도로 링크의 상세 정보를 플로팅 오버레이로 보여주는 컴포넌트
<template>
  <div
    @click.stop
    class="fixed z-[120] w-80 rounded-xl border border-indigo-500/40 bg-slate-950/95 p-4 text-xs text-slate-300 shadow-2xl backdrop-blur"
    :style="{
      left: `${position.x + 12}px`,
      top: `${position.y + 12}px`,
    }"
  >
    <div class="mb-3 flex items-center justify-between border-b border-slate-700 pb-2">
      <span class="font-black text-indigo-400">💡링크 정보</span>
      <button
        @click="$emit('close')"
        class="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-white"
        title="닫기"
      >
        <i class="pi pi-times"></i>
      </button>
    </div>
    <dl class="grid grid-cols-[72px_1fr] gap-x-3 gap-y-2">
      <dt class="text-slate-500">링크 ID</dt>
      <dd class="break-all font-mono">{{ edge.getProperties()?.LINK_ID || '-' }}</dd>
      <dt class="text-slate-500">도로명</dt>
      <dd>{{ edge.getProperties()?.ROAD_NAME || '이름 없음' }}</dd>
      <dt class="text-slate-500">차로 수</dt>
      <dd>{{ edge.getProperties()?.LANES || 0 }}</dd>
      <dt class="text-slate-500">제한속도</dt>
      <dd>{{ edge.getProperties()?.MAX_SPD || 0 }} km/h</dd>
      <dt class="text-slate-500" v-if="edge.getProperties()?.VARIABLE_LANES">가변차로 수</dt>
      <dd v-if="edge.getProperties()?.VARIABLE_LANES">{{ edge.getProperties()?.VARIABLE_LANES }} </dd>
      <dt class="text-slate-500" v-if="edge.getProperties()?.IS_ONEWAY">일방통행</dt>
      <dd v-if="edge.getProperties()?.IS_ONEWAY">{{ edge.getProperties()?.IS_ONEWAY }} </dd>
      <dt class="text-slate-500" v-if="edge.getProperties()?.IS_BLOCKED">도로통제</dt>
      <dd v-if="edge.getProperties()?.IS_BLOCKED">{{ edge.getProperties()?.IS_BLOCKED }} </dd>
    </dl>

    <section
      v-if="edge.getProperties()?.IS_UTURN"
      class="mt-4 border-t border-amber-500/30 pt-3"
    >
      <div class="mb-2 flex items-center gap-2 font-bold text-amber-300">
        <i class="pi pi-replay"></i>
        <span>유턴 연결</span>
      </div>
      <div v-if="isLoadingUturn" class="text-slate-500">연결정보를 불러오는 중입니다.</div>
      <dl v-else-if="uturnConnection" class="grid grid-cols-[72px_1fr] gap-x-3 gap-y-2">
        <dt class="text-slate-500">출발 링크</dt>
        <dd class="break-all font-mono">{{ uturnConnection.linkId }}</dd>
        <dt class="text-slate-500">출발 차로</dt>
        <dd>{{ uturnConnection.lanes }}</dd>
        <dt class="text-slate-500">도착 링크</dt>
        <dd class="break-all font-mono">{{ uturnConnection.targetLinkId }}</dd>
        <dt class="text-slate-500">도착 차로</dt>
        <dd>{{ uturnConnection.targetLanes }}</dd>
      </dl>
      <p v-else class="text-slate-500">저장된 유턴 연결정보가 없습니다.</p>
    </section>

    <!-- <div class="mt-2 max-h-40 overflow-y-auto rounded bg-slate-900/50 p-2 font-mono text-[10px] text-slate-400">
      <pre class="whitespace-pre-wrap">{{ edge.getProperties() }}</pre>
    </div> -->

    <div
      v-if="currentEventId"
      class="mt-4 flex justify-end gap-2 border-t border-slate-800 pt-3"
    >
      <button
        @click="$emit('edit')"
        class="rounded-lg border border-indigo-500/30 bg-indigo-600/20 px-3 py-1.5 font-bold text-indigo-300 transition-colors hover:bg-indigo-600 hover:text-white"
      >
        편집
      </button>
      <button
        v-if="edge.getProperties()?.IS_USER_ADDED"
        @click="$emit('delete')"
        class="rounded-lg border border-rose-500/30 bg-rose-600/20 px-3 py-1.5 font-bold text-rose-300 transition-colors hover:bg-rose-600 hover:text-white"
      >
        링크삭제
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";

type UturnConnection = {
  linkId: string;
  lanes: number;
  targetLinkId: string;
  targetLanes: number;
};

const props = defineProps<{
  edge: any;
  position: { x: number; y: number };
  scenarioId?: string;
  currentEventId: string | null;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "edit"): void;
  (e: "delete"): void;
}>();

const closeOnOutsideClick = () => emit("close");

const uturnConnection = ref<UturnConnection | null>(null);
const isLoadingUturn = ref(false);
const edgeId = computed(() => String(props.edge.getProperties()?.LINK_ID ?? ""));
const isUturn = computed(() => Boolean(props.edge.getProperties()?.IS_UTURN));
let uturnRequestId = 0;

watch(
  [isUturn, edgeId, () => props.scenarioId, () => props.currentEventId],
  async ([isUturnLink, linkId, scenarioId, eventId]) => {
    const requestId = ++uturnRequestId;
    uturnConnection.value = null;
    isLoadingUturn.value = false;

    if (!isUturnLink || !linkId || !scenarioId || !eventId) return;

    isLoadingUturn.value = true;
    try {
      const result = await $fetch<{ selectedLinks?: UturnConnection[] }>(
        `/api/uturns/${eventId}`,
        { query: { scenarioId, eventId } },
      );
      if (requestId !== uturnRequestId) return;
      uturnConnection.value =
        result.selectedLinks?.find((link) => link.linkId === linkId) ?? null;
    } catch (error) {
      if (requestId !== uturnRequestId) return;
      console.warn("Failed to load U-turn connection:", error);
    } finally {
      if (requestId === uturnRequestId) isLoadingUturn.value = false;
    }
  },
  { immediate: true },
);

onMounted(() => document.addEventListener("click", closeOnOutsideClick));
onBeforeUnmount(() =>
  document.removeEventListener("click", closeOnOutsideClick),
);
</script>
