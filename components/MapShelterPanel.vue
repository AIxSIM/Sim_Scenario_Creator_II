// 대피소 목록을 보여주고 신규 대피소 파일 업로드 및 추가 모드를 제어하는 슬라이딩 패널 컴포넌트
<template>
  <div
    class="fixed top-32 right-0 z-40 w-[400px] h-[calc(100vh-160px)] flex flex-col pr-4 overflow-hidden pointer-events-auto"
  >
    <!-- Header -->
    <div
      class="bg-slate-600 backdrop-blur-xl p-1.5 rounded-t-2xl border-t border-l border-r border-slate-700/50 shadow-[0_-10px_30px_rgba(0,0,0,0.3)]"
    >
      <div class="flex items-center justify-between px-3 py-2">
        <div class="flex items-center gap-2">
          <i class="pi pi-building text-emerald-400 text-sm"></i>
          <span class="text-sm font-black uppercase tracking-widest text-emerald-400">대피소 목록</span>
          <span class="text-xs px-1.5 py-0.5 rounded-full font-black bg-slate-900 text-white min-w-[1.2rem] text-center">
            {{ shelters.length }}
          </span>
        </div>

        <div class="flex items-center gap-1">
          <button
            @click="$emit('toggleAddMode')"
            class="px-2 py-1 rounded-lg text-[10px] font-black transition-all flex items-center gap-1"
            :class="isShelterAddMode
              ? 'bg-indigo-600 text-white border border-indigo-500'
              : 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white'"
            title="대피소 추가 모드"
          >
            <i class="pi pi-plus text-[10px]"></i>
            <span>추가</span>
          </button>
          <button
            @click="$emit('close')"
            class="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all"
          >
            <i class="pi pi-times text-xs"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div v-if="isShelterAddMode" class="flex gap-2 bg-slate-600 p-2">
      <div class="flex bg-slate-800/50 p-1 rounded-xl border border-slate-700/50 gap-1">
        <button
          v-for="range in linkSearchRange"
          :key="range.code"
          @click="$emit('update:selectedSearchLinkRange', range)"
          class="px-1 py-1 rounded-lg text-[10px] font-black uppercase transition-all duration-300"
          :class="selectedSearchLinkRange.code === range.code
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
            : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'"
        >
          {{ range.name }}
        </button>
      </div>
      <div class="flex bg-slate-800/40 rounded-lg border border-slate-700/50 p-1">
        <input
          :key="inputKey"
          type="file"
          @change="$emit('handleFile', $event)"
          accept=".csv"
          class="text-xs text-slate-400 file:mr-2 file:py-1 file:px-1 file:rounded-md file:border-0 file:text-[10px] file:font-black file:uppercase file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20 transition-all cursor-pointer"
        />
      </div>
    </div>

    <div
      class="bg-slate-600 backdrop-blur-md border-l border-r border-b border-slate-700/50 p-2 rounded-b-3xl shadow-[0_20px_40px_rgba(0,0,0,0.4)] flex-1 flex flex-col"
    >
      <div
        v-if="shelters.length === 0"
        class="flex-1 flex flex-col items-center justify-center text-slate-600 italic"
      >
        <i class="pi pi-inbox text-3xl mb-2 opacity-20"></i>
        <span class="text-sm">Empty Shelter List</span>
      </div>
      <div v-else class="flex-1 overflow-y-auto custom-scrollbar space-y-2 p-1">
        <ShelterItem
          v-for="shelter in shelters"
          :key="shelter.id"
          :shelter="shelter"
          @click="$emit('clickShelter', shelter)"
          @edit="$emit('editShelter', shelter)"
          @delete="$emit('deleteShelter', shelter)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Shelter } from "~/server/services/lowdb";

defineProps<{
  shelters: Shelter[];
  isShelterAddMode: boolean;
  linkSearchRange: { name: string; code: number }[];
  selectedSearchLinkRange: { name: string; code: number };
  inputKey: number;
}>();

defineEmits<{
  (e: "close"): void;
  (e: "toggleAddMode"): void;
  (e: "update:selectedSearchLinkRange", range: { name: string; code: number }): void;
  (e: "handleFile", event: Event): void;
  (e: "clickShelter", shelter: Shelter): void;
  (e: "editShelter", shelter: Shelter): void;
  (e: "deleteShelter", shelter: Shelter): void;
}>();
</script>
