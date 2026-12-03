// 선택된 교차로 노드의 상세 정보를 플로팅 오버레이로 보여주는 컴포넌트
<template>
  <div
    @click.stop
    class="fixed z-[120] w-80 rounded-xl border border-amber-500/40 bg-slate-950/95 p-4 text-xs text-slate-300 shadow-2xl backdrop-blur"
    :style="{
      left: `${position.x + 12}px`,
      top: `${position.y + 12}px`,
    }"
  >
    <div class="mb-3 flex items-center justify-between border-b border-slate-700 pb-2">
      <span class="font-black text-amber-400">선택 노드 상세정보</span>
      <button
        @click="$emit('close')"
        class="group flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-white"
        title="닫기"
      >
        <i class="pi pi-times group-hover:rotate-180 transition-all"></i>
      </button>
    </div>
    <dl class="grid grid-cols-[72px_1fr] gap-x-3 gap-y-2">
      <dt class="text-slate-500">노드 ID</dt>
      <dd class="break-all font-mono">{{ node.getProperties()?.NODE_ID || '-' }}</dd>
      <dt class="text-slate-500">노드명</dt>
      <dd>{{ node.getProperties()?.NODE_NAME || '이름 없음' }}</dd>
      <dt class="text-slate-500">유형</dt>
      <dd>{{ node.getProperties()?.IS_TL ? '신호 교차로' : '일반 교차로' }}</dd>
    </dl>
    <div
      v-if="currentEventId"
      class="mt-4 flex justify-end gap-2 border-t border-slate-800 pt-3"
    >
      <button
        @click="$emit('edit')"
        class="rounded-lg border border-amber-500/30 bg-amber-600/20 px-3 py-1.5 font-bold text-amber-300 transition-colors hover:bg-amber-600 hover:text-white"
      >
        편집
      </button>
      <button
        v-if="node.getProperties()?.IS_USER_ADDED"
        @click="$emit('delete')"
        class="rounded-lg border border-rose-500/30 bg-rose-600/20 px-3 py-1.5 font-bold text-rose-300 transition-colors hover:bg-rose-600 hover:text-white"
      >
        삭제
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  node: any;
  position: { x: number; y: number };
  currentEventId: string | null;
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "edit"): void;
  (e: "delete"): void;
}>();

const closeOnOutsideClick = () => emit("close");

onMounted(() => document.addEventListener("click", closeOnOutsideClick));
onBeforeUnmount(() =>
  document.removeEventListener("click", closeOnOutsideClick),
);
</script>
