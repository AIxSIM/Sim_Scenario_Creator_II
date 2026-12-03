<template>
  <div
    @click="$emit('click', area)"
    class="group p-3 rounded-2xl bg-slate-800 border border-slate-700/30 hover:border-indigo-500/50 hover:bg-slate-800/80 transition-all cursor-pointer"
  >
    <div class="flex justify-between items-center">
      <div class="flex items-center gap-3">
        <div class="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
          <i class="pi text-indigo-400 text-xs" :class="area.type === 'circle' ? 'pi-circle' : area.type === 'ellipse' ? 'pi-info-circle' : 'pi-share-alt'"></i>
        </div>
        <div class="flex flex-col">
          <h4 class="flex gap-1 font-black text-white text-sm tracking-tight group-hover:text-indigo-400 transition-colors">
            <span class="text-blue-400 uppercase">
              {{ area.role === 'arrival' ? "도착" : "출발" }}
            </span>
            <span>
              {{ area.name || '-' }}
            </span>
          </h4>
          <span class="text-[9px] font-black text-slate-500 uppercase tracking-widest">
            {{ area.type }} mode
          </span>
        </div>
      </div>
      <div class="flex gap-1.5 transition-all">
        <button
          @click.stop="$emit('edit', area.id)"
          class="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
          title="이름 수정"
        >
          <i class="pi pi-pencil text-[10px]"></i>
        </button>
        <button
          @click.stop="$emit('delete', area.id)"
          class="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-500 hover:text-white transition-colors"
          title="삭제"
        >
          <i class="pi pi-trash text-[10px]"></i>
        </button>
      </div>
    </div>
    <div class="mt-2 flex items-center gap-4 border-t border-slate-700/50 pt-2">
        <div class="flex items-center gap-2">
            <span class="text-[10px] text-slate-500 font-black uppercase tracking-tighter">Center</span>
            <span class="text-[10px] font-mono text-slate-400">
                {{ area.center.x.toFixed(4) }}, {{ area.center.y.toFixed(4) }}
            </span>
        </div>
        <div class="flex items-center gap-2" v-if="area.type === 'circle'">
            <span class="text-[10px] text-slate-500 font-black uppercase tracking-tighter">Radius</span>
            <span class="text-[10px] font-mono text-slate-400">
                {{ (area.radius / 1000).toFixed(1) }} km
            </span>
        </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  area: any;
}>();

defineEmits<{
  (e: "click", area: any): void;
  (e: "edit", id: string): void;
  (e: "delete", id: string): void;
}>();
</script>
