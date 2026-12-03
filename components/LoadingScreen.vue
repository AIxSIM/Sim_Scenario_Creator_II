<template>
  <div v-if="isLoading" class="fixed inset-0 z-[9999] flex items-center justify-center pointer-events-none">
    <div class="flex items-center gap-5 p-5 px-8 bg-slate-900/90 backdrop-blur-xl border border-slate-700/50 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] pointer-events-auto">
      <div class="relative w-10 h-10">
        <div class="absolute inset-0 rounded-full border-2 border-slate-800"></div>
        <div class="absolute inset-0 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
        <div class="absolute inset-2 rounded-full bg-indigo-500/10 blur-sm animate-pulse"></div>
      </div>
      <div class="flex flex-col">
        <span class="text-[9px] uppercase tracking-[0.3em] font-black text-indigo-400/80">System Status</span>
        <div class="text-base font-bold text-white tracking-tight flex items-center gap-2">
          {{ loadingMessage }}
          <span class="flex gap-0.5">
            <span class="w-1 h-1 rounded-full bg-indigo-500 animate-bounce"></span>
            <span class="w-1 h-1 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.2s]"></span>
            <span class="w-1 h-1 rounded-full bg-indigo-500 animate-bounce [animation-delay:0.4s]"></span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps({
  isLoading: {
    type: Boolean,
    default: false
  },
  loadingMessage: {
    type: String,
    default: ''
  }
})
</script>