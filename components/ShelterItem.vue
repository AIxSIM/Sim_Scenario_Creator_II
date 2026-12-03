<template>
  <div
    @click="$emit('click', shelter)"
    class="group p-4 rounded-2xl bg-slate-800 border border-slate-700/30 hover:border-indigo-500/50 hover:bg-slate-800/80 transition-all cursor-pointer"
  >
    <div class="flex justify-between items-center">
      <div class="flex items-center gap-2 font-bold text-white text-sm group-hover:text-indigo-300">
        <div class="w-0.5 h-3 rounded-full bg-indigo-500"></div>
        {{ shelter.name }}
      </div>

      <div class="flex gap-1.5 group-hover:opacity-100 transition-all">
        <button
          @click.stop="$emit('edit', shelter)"
          class="p-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300"
        >
          <i class="pi pi-pencil text-sm"></i>
        </button>
        <button
          @click.stop="$emit('delete', shelter.id + '')"
          class="p-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-500 hover:text-white"
        >
          <i class="pi pi-trash text-sm"></i>
        </button>
      </div>
    </div>
    <div class="text-xs text-gray-500 mt-1">
      {{ shelter.description }}
    </div>
    <div class="flex items-center gap-3">
      <div class="flex items-center gap-1.5">
        <i class="pi pi-users text-indigo-400 text-sm"></i>
        <span class="text-sm font-bold text-slate-400 uppercase tracking-tighter">
          수용인원: {{ shelter.capacity }} 명
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Shelter } from "~/server/services/lowdb";

defineProps<{
  shelter: Shelter;
}>();

defineEmits<{
  (e: "click", shelter: Shelter): void;
  (e: "edit", shelter: Shelter): void;
  (e: "delete", id: string): void;
}>();
</script>
