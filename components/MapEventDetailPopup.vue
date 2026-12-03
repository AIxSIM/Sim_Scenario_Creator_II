<!-- 선택된 이벤트 영역의 컨텍스트 작업을 플로팅 오버레이로 제공하는 컴포넌트 -->
<template>
  <div
    @click.stop
    class="fixed z-[120] w-80 rounded-xl border border-emerald-500/40 bg-slate-950/95 p-4 text-xs text-slate-300 shadow-2xl backdrop-blur"
    :style="{
      left: `${position.x + 12}px`,
      top: `${position.y + 12}px`,
    }"
  >
    <div class="mb-3 flex items-center justify-between border-b border-slate-700 pb-2">
      <span class="font-black text-emerald-400">이벤트 영역 작업</span>
      <button
        class="flex h-6 w-6 items-center justify-center rounded text-slate-400 hover:bg-slate-800 hover:text-white"
        title="닫기"
        @click="$emit('close')"
      >
        <i class="pi pi-times"></i>
      </button>
    </div>

    <dl class="grid grid-cols-[72px_1fr] gap-x-3 gap-y-2">
      <dt class="text-slate-500">영역명</dt>
      <dd>{{ area.name || '이름 없음' }}</dd>
      <dt class="text-slate-500">영역 유형</dt>
      <dd>{{ area.eventAreaType }}</dd>
    </dl>

    <div class="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3">
      <button
        v-for="action in actions"
        :key="action"
        class="rounded-lg border border-emerald-500/30 bg-emerald-600/20 px-3 py-1.5 font-bold text-emerald-300 transition-colors hover:bg-emerald-600 hover:text-white"
        @click="$emit('action', action)"
      >
        {{ action }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  area: any;
  position: { x: number; y: number };
}>();

const emit = defineEmits<{
  (e: "close"): void;
  (e: "action", action: string): void;
}>();

const closeOnOutsideClick = () => emit("close");

onMounted(() => document.addEventListener("click", closeOnOutsideClick));
onBeforeUnmount(() =>
  document.removeEventListener("click", closeOnOutsideClick),
);

const actions = [
  "진입도로 차단",
  "차단링크 보이기",
  "차단링크 감추기",
  "차단목록 초기화",
  "맨뒤로 보내기",
];
</script>
