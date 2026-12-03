<template>
  <div @click="$emit('click', agent)" class="group p-4 rounded-2xl bg-slate-800 border border-slate-700/30 hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all cursor-pointer" >
    <div class="flex justify-between mb-3">
      <div class="flex flex-col gap-1">
        <div class="flex gap-2 items-center text-sm font-black text-white text-md tracking-tight mb-0.5 group-hover:text-emerald-400 transition-colors">
          <div class="w-0.5 h-3 rounded-full bg-indigo-400"></div>
          <div> {{ agent.name }} </div>
        </div>
      </div>
      <div class="flex gap-1.5 scale-90 transition-all">
        <button @click.stop="$emit('edit', agent)" class="w-8 h-8 p-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors" >
          <i class="pi pi-pencil text-sm"></i>
        </button>
        <button @click.stop="$emit('delete', agent.id || '')" class="w-8 h-8 p-1 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-500 hover:text-white transition-colors" >
          <i class="pi pi-trash text-sm"></i>
        </button>
      </div>
    </div>

    <div class="mt-2 text-xs text-slate-300 flex flex-col items-center- gap-1.5">
      <div>
        <span> {{ agent.startTime }} </span> ~ <span> {{ agent.endTime }} </span>
      </div>
      <div>
        볼륨: <span> {{  agent.volume }}</span>
      </div>
      <div>
        Duration: <span> {{  agent.duration }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  agent: any;
}>();

defineEmits<{
  (e: "click", agent: any): void;
  (e: "edit", agent: any): void;
  (e: "delete", id: string): void;
}>();
</script>
