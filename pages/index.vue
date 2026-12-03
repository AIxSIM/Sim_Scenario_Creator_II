<template>
  <div class="min-h-screen bg-[#0f172a] text-slate-200 relative overflow-hidden selection:bg-indigo-500/30">
    <!-- Sophisticated Background Patterns -->
    <div class="absolute inset-0 z-0 overflow-hidden pointer-events-none">
      <div
        class="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-indigo-500/10 blur-[120px] rounded-full opacity-50">
      </div>
      <div class="absolute bottom-0 right-0 w-[500px] h-[500px] bg-emerald-500/5 blur-[100px] rounded-full opacity-30">
      </div>
      <!-- Technical Grid Background -->
      <div class="absolute inset-0 opacity-[0.03]"
        style="background-image: radial-gradient(#6366f1 1px, transparent 1px); background-size: 32px 32px;">
      </div>
      <!-- Moving Accent Lines -->
      <div
        class="absolute top-1/4 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent">
      </div>
    </div>

    <div class="relative z-10 max-w-7xl- mx-auto px-6 pt-24 pb-16 flex flex-col items-center">
      <!-- Sophisticated Brand Header -->
      <header class="flex flex-col items-center text-center space-y-8 mb-20 animate__animated animate__fadeIn">
        <div class="relative group">
          <div
            class="absolute -inset-4 bg-indigo-500/20 rounded-[2rem] blur-xl opacity-0 group-hover:opacity-100 transition duration-700 animate-ping">
          </div>
          <div
            class="relative w-24 h-24 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center shadow-2xl group-hover:border-indigo-500/50 transition-colors duration-500">
            <i class="pi pi-box text-5xl text-indigo-500 group-hover:scale-110 transition-transform duration-500 "></i>
            <!-- Orbital emerald dot (clockwise) -->
            <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div class="w-0 h-0 relative orbit-cw">
                <div
                  class="absolute w-4 h-4 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981] border-2 border-[#0f172a]"
                  style="top: -60px; left: -8px;">
                </div>
              </div>
            </div>
            <!-- Orbital indigo dot (counter-clockwise) -->
            <div class="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div class="w-0 h-0 relative orbit-ccw">
                <div
                  class="absolute w-3 h-3 rounded-full bg-indigo-500 shadow-[0_0_8px_#6366f1] border-2 border-[#0f172a]"
                  style="top: -58px; left: -6px;">
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-4">
          <div class="flex items-center justify-center gap-3">
            <div class="h-[1px] w-8 bg-slate-800"></div>
            <span class="text-[10px] font-black uppercase tracking-[0.4em] text-indigo-400 opacity-80">Advanced Scenario
              Engineering</span>
            <div class="h-[1px] w-8 bg-slate-800"></div>
          </div>
          <h1 class="text-4xl md:text-6xl font-black tracking-tighter text-white uppercase italic leading-[0.9] select-none" >
            <span class="text-lime-400/90 font-bold tracking-wider">
              AIxSIM
            </span><span class="text-indigo-500">Scenario</span> Builder
          </h1>
          <p class="max-w-2xl mx-auto text-slate-400 text-lg md:text-xl font-medium tracking-tight leading-relaxed">
            <span class="text-white">복합 예외 상황</span> 시나리오 생성도구<br />
          </p>
        </div>
        <div class="logo-wrapper">
          <img
            :src="logo"
            alt="ETRI"
            class="h-64 logo-image"
            :class="{ 'logo-revealed': logoLoaded }"
            @load="logoLoaded = true"
          />
        </div>
        <div class="flex flex-wrap items-center justify-center gap-6 pt-4">
          <nuxt-link to="/scenarios"
            class="group relative h-16 px-10 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black transition-all duration-300 shadow-[0_20px_40px_-15px_rgba(99,102,241,0.5)] active:scale-95 overflow-hidden">
            <div
              class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000">
            </div>
            <span class="flex items-center gap-2 uppercase tracking-wider group-hover:tracking-widest">
              <span>Enter</span>
              <i class="pi pi-arrow-right group-hover:scale-150"></i>
            </span>
          </nuxt-link>
          <!--
          <nuxt-link to="/scenario_events"
            class="group relative h-16 px-10 flex items-center justify-center bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-black transition-all duration-300 shadow-[0_20px_40px_-15px_rgba(99,102,241,0.5)] active:scale-95 overflow-hidden">
            <div
              class="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000">
            </div>
            <span class="relative flex items-center gap-3 text-lg uppercase tracking-widest">
              시나리오 이벤트
              <i class="pi pi-arrow-right text-sm"></i>
            </span>
          </nuxt-link>
          -->

          <!-- <nuxt-link to="/about">
            <button
              class="h-16 px-8 flex items-center justify-center bg-slate-900/50 backdrop-blur-md hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-2xl font-bold transition-all active:scale-95">
              Documentation
            </button>
          </nuxt-link> -->
        </div>

      </header>

      <!-- System Status Bar -->
      <footer
        class="fixed bottom-0 w-full max-w-6xl m-4 pt-10 flex flex-col md:flex-row items-center justify-between gap-6 animate__animated animate__fadeIn">
        <div class="flex items-center gap-8">
          <div class="flex items-center gap-3">
            <div class="w-1 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]"></div>
            <span class="font-mono text-[10px] text-slate-500 uppercase tracking-wider">ETRI</span>
          </div>
          <div class="h-4 w-[1px] bg-slate-800 hidden md:block"></div>
          <div class="flex items-center gap-3">
            <div class="w-1 h-2 rounded-full bg-yellow-500 animate-pulse shadow-[0_0_8px_#facc15]"></div>
            <span class="font-mono text-[10px] text-slate-600 uppercase tracking-wider">Build v0.1.0</span>
          </div>
        </div>
        <div class="flex items-center gap-6">
          <p class="text-slate-600 text-[10px] font-black tracking-wider uppercase">
            &copy; 2026 SCENARIO EDITOR. High-Fidelity Simulation.
          </p>
        </div>
      </footer>
    </div>
  </div>
</template>

<script setup>
definePageMeta({
  hideNavbar: true
})

import logo from '@/assets/etri.png'
import { ref } from 'vue'

const logoLoaded = ref(false)

// Log functionality kept for debugging if needed
const { $log } = useNuxtApp();
if ($log) {
  $log.info("Scenario Modeler Landing Page Initialized---");
}
</script>

<style scoped>
/* Page-specific typography and layout tweaks */
.tracking-tighter {
  letter-spacing: -0.05em;
}

.logo-wrapper {
  perspective: 800px;
}

.logo-image {
  transition: all 1.2s cubic-bezier(0.34, 1.56, 0.64, 1);
  filter: saturate(0.7) brightness(0.9);
  will-change: transform, filter;
}

.logo-revealed {
  transform: scale(1.25) translateZ(40px);
  filter: saturate(1) brightness(1.1) drop-shadow(0 20px 60px rgba(99, 102, 241, 0.3));
}

/* Orbital dot animations */
.orbit-cw {
  animation: orbit-cw 16s linear infinite;
  will-change: transform;
}

.orbit-ccw {
  animation: orbit-ccw 8s linear infinite;
  will-change: transform;
}

@keyframes orbit-cw {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes orbit-ccw {
  from { transform: rotate(360deg); }
  to { transform: rotate(0deg); }
}

/* Custom scrollbar for subtle UX */
::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: #0f172a;
}

::-webkit-scrollbar-thumb {
  background: #1e293b;
  border-radius: 10px;
}

::-webkit-scrollbar-thumb:hover {
  background: #334155;
}
</style>
