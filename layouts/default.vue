<template>
  <div class="min-h-screen bg-[#0f172a] font-sans antialiased text-slate-200 selection:bg-indigo-500/30">
    <!-- Sophisticated Glassmorphism Header -->
    <header v-if="!route.meta.hideNavbar" class="sticky top-0 z-50 w-full border-b border-slate-800/50 bg-[#0f172a]/80 backdrop-blur-xl">
      <div class="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <!-- Brand Section -->
        <div class="flex items-center gap-4 group cursor-pointer" @click="navigateTo('/')">
          <div class="relative flex items-center justify-center w-10 h-10 rounded-2xl bg-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.4)] group-hover:scale-110 transition-transform duration-500">
            <i class="pi pi-shield text-xl text-white"></i>
            <div class="absolute -inset-1 bg-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
          </div>
          <div class="flex flex-col leading-tight">
            <span class="text-[10px] uppercase tracking-[0.3em] font-black text-indigo-400 opacity-70">복합예외상황</span>
            <h1 class="text-lg font-black tracking-tighter text-white">
              시나리오 <span class="text-indigo-500">생성도구</span>
            </h1>
          </div>
        </div>

        <!-- Navigation Menu -->
        <nav class="hidden md:flex items-center gap-1.5 p-1.5 bg-slate-900/50 rounded-2xl border border-slate-800/50">
          <template v-for="item in menuItems" :key="item.route">
            <router-link
              v-slot="{ href, navigate, isActive, isExactActive }"
              :to="item.route"
              custom
            >
              <a
                :href="href"
                @click="navigate"
                class="relative px-5 py-2 rounded-xl text-sm font-bold transition-all duration-300 flex items-center gap-2 overflow-hidden group"
                :class="[
                  (item.route === '/' ? isExactActive : isActive)
                    ? 'text-white bg-indigo-500/10 border border-indigo-500/90 shadow-[0_0_15px_rgba(99,102,241,0.1)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                ]"
              >
                <i :class="[item.icon, 'text-xs transition-transform group-hover:scale-110']"></i>
                {{ item.label }}
                <!-- Active Indicator Dot -->
                <!-- <div
                  v-if="item.route === '/' ? isExactActive : isActive"
                  class="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1]"
                ></div> -->
              </a>
            </router-link>
          </template>
        </nav>


      </div>
    </header>

    <!-- Content slot becomes padded for visual focus -->
    <main class="relative" :class="route.meta.hideNavbar ? 'min-h-screen' : 'min-h-[calc(100vh-64px)]'">
      <slot />
    </main>
  </div>
</template>

<script setup>
const route = useRoute();
const menuItems = [
  {
    label: "홈",
    route: "/",
    icon: "pi pi-th-large",
  },
  {
    label: "시나리오",
    route: "/scenarios",
    icon: "pi pi-folder-open",
  },
  {
    label: "도움말",
    route: "/about",
    icon: "pi pi-chart-bar",
  },
];
</script>

<style scoped>
/* Page transition placeholders if needed */
.page-enter-active,
.page-leave-active {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
.page-enter-from,
.page-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
