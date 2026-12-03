<template>
  <nav class="flex items-center gap-2 p-1.5 backdrop-blur-md border border-slate-100/10 rounded-2xl w-fit shadow-2xl mb-8">
    <nuxt-link to="/"
      class="group flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 text-slate-400 hover:text-white hover:bg-slate-800/50 active:scale-95"
      exact-active-class="!bg-indigo-600 !text-white !shadow-lg !shadow-indigo-500/20">
      <i class="pi pi-home text-[14px]"></i>
      <span>홈</span>
    </nuxt-link>

    <div class="w-px h-4 bg-slate-800 mx-1"></div>
    <nuxt-link to="/scenarios"
      class="group flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 text-slate-400 hover:text-white hover:bg-slate-800/50 active:scale-95"
      active-class="!bg-indigo-600 !text-white !shadow-lg !shadow-indigo-500/20">
      <!-- <i class="pi pi-folder text-[14px]"></i> -->
      <i class="pi pi-list text-[14px]"></i>
      <span>시나리오</span>
    </nuxt-link>

    <!-- <nuxt-link to="/scenario_events"
      class="group flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 text-slate-400 hover:text-white hover:bg-slate-800/50 active:scale-95"
      active-class="!bg-indigo-600 !text-white !shadow-lg !shadow-indigo-500/20">
      <i class="pi pi-list text-[14px]"></i>
      <span>시나리오 이벤트</span>
    </nuxt-link> -->
  </nav>
</template>

<script setup>
// Navigation component for upper-level pages
</script>

<style scoped>
/* NuxtLink active classes are handled via tailwind !important modifiers in template */
</style>
