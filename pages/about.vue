<template>
  <div class="min-h-screen bg-[#0f172a] text-slate-200">
    <div class="max-w-5xl mx-auto px-6 py-16 space-y-16">
      <!-- Logo & Title Section -->
      <header class="flex flex-col items-center text-center space-y-6">
        <!-- <div class="relative group">
          <div class="absolute -inset-4 bg-indigo-500 rounded-3xl blur-2xl opacity-20 group-hover:opacity-40 transition duration-1000"></div>
          <div class="relative w-20 h-20 rounded-3xl bg-indigo-500 shadow-[0_0_30px_rgba(99,102,241,0.3)] flex items-center justify-center animate__animated animate__zoomIn">
            <i class="pi pi-shield text-4xl text-white" />
          </div>
        </div> -->
        <div class="space-y-3 animate__animated animate__fadeIn">
          <div class="inline-flex items-center px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[10px] font-black uppercase tracking-[0.3em] mb-2">
            System Documentation
          </div>
          <h1 class="text-4xl md:text-6xl font-black tracking-tighter text-white uppercase italic">
            Synthetic Data <span class="text-indigo-500">Modeler</span>
          </h1>
          <p class="text-slate-400 text-lg md:text-xl font-medium tracking-tight">
            원전 예외상황 시나리오 생성을 위한 데이터 환경 구축 가이드
          </p>
        </div>
      </header>

      <!-- Main Guide Section -->
      <div class="grid grid-cols-1 gap-12 animate__animated animate__fadeIn animate__delay-0s">

        <!-- Shelter Format Guide -->
        <section class="relative group">
          <!-- Ambient Light -->
          <div class="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-[2.5rem] blur-xl opacity-10 group-hover:opacity-20 transition duration-500"></div>

          <div class="relative bg-slate-900/60 backdrop-blur-2xl border border-slate-800/50 rounded-[2rem] overflow-hidden shadow-2xl">
            <!-- Header Bar -->
            <div class="bg-slate-800/40 px-8 py-6 border-b border-slate-700/50 flex items-center justify-between">
              <div class="flex items-center gap-5">
                <span class="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner">
                  <i class="pi pi-building text-2xl" />
                </span>
                <div>
                  <h2 class="text-xl font-bold text-white tracking-widest uppercase">대피소 등록</h2>
                  <div class="flex items-center gap-2">
                    <span class="text-[10px] text-slate-500 font-mono tracking-widest uppercase italic">File Target:</span>
                    <span class="text-[10px] text-emerald-400 font-mono tracking-widest uppercase font-bold">shelters.csv</span>
                  </div>
                </div>
              </div>
              <div class="hidden sm:flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-950/50 border border-slate-800">
                <div class="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span class="text-[10px] text-slate-400 font-bold tracking-widest uppercase">Validated Format</span>
              </div>
            </div>

            <!-- Content -->
            <div class="p-8 md:p-10 space-y-12">
              <div class="max-w-3xl">
                <p class="text-slate-300 text-lg leading-relaxed">
                  시뮬레이션 환경에 대피소를 일괄 등록하기 위해 전용 CSV 포맷을 지원합니다.
                  <span class="text-indigo-400 font-bold">UTF-8 인코딩</span>으로 저장된 쉼표(,) 구분 파일을 권장
                </p>
              </div>

              <!-- Format Example -->
              <div class="space-y-5">
                <div class="flex items-center justify-between px-2">
                  <span class="text-xs font-bold text-slate-500 tracking-[0.2em] uppercase">Example Specification</span>
                </div>

                <div class="group/code relative">
                  <div class="absolute -inset-0.5 bg-gradient-to-r from-indigo-500/50 to-emerald-500/50 rounded-2xl blur opacity-0 group-hover/code:opacity-20 transition duration-500"></div>
                  <div class="relative bg-slate-950 p-8 rounded-2xl border border-slate-800 font-mono text-sm shadow-2xl overflow-x-auto">
                    <div class="flex gap-2 mb-6 border-b border-slate-800 pb-4">
                      <div class="w-2.5 h-2.5 rounded-full bg-slate-800"></div>
                      <div class="w-2.5 h-2.5 rounded-full bg-green-800"></div>
                      <div class="w-2.5 h-2.5 rounded-full bg-slate-800"></div>
                      <span class="ml-4 text-[10px] text-slate-600 uppercase tracking-widest">CSV Payload View</span>
                    </div>
                    <div class="space-y-2">
                      <div class="flex items-center gap-4">
                        <span class="text-slate-700 select-none w-4 text-right">1</span>
                        <div class="text-emerald-400 font-bold">name, capacity, x, y</div>
                      </div>
                      <div class="flex items-center gap-4">
                        <span class="text-slate-700 select-none w-4 text-right">2</span>
                        <div class="text-slate-300">한남초등학교, 300, 127.000000, 37.000000</div>
                      </div>
                      <div class="flex items-center gap-4">
                        <span class="text-slate-700 select-none w-4 text-right">3</span>
                        <div class="text-slate-500 italic"># 추가 대피소 데이터를 아래 줄에 계속 입력하세요.</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Field Specs Grid -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div class="group/item flex gap-5 p-6 rounded-2xl bg-slate-800/20 border border-slate-800 hover:border-indigo-500/30 hover:bg-slate-800/40 transition-all duration-300">
                  <div class="text-indigo-500/30 font-black text-3xl font-mono leading-none group-hover/item:text-indigo-500/60 transition-colors">01</div>
                  <div class="space-y-2">
                    <div class="text-white font-bold tracking-widest uppercase flex items-center gap-2">
                      Name
                      <span class="text-[9px] px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">KEY</span>
                    </div>
                    <div class="text-sm text-slate-400 leading-relaxed font-medium">대피소의 식별 명칭입니다. 실제 지도 시스템의 마커 라벨로 사용됩니다.</div>
                  </div>
                </div>
                <div class="group/item flex gap-5 p-6 rounded-2xl bg-slate-800/20 border border-slate-800 hover:border-emerald-500/30 hover:bg-slate-800/40 transition-all duration-300">
                  <div class="text-emerald-500/30 font-black text-3xl font-mono leading-none group-hover/item:text-emerald-500/60 transition-colors">02</div>
                  <div class="space-y-2">
                    <div class="text-white font-bold tracking-widest uppercase">Capacity</div>
                    <div class="text-sm text-slate-400 leading-relaxed font-medium">최대 수용 가능 인원입니다. 재난 발생 시 대피 최적화 알고리즘의 변수로 활용됩니다.</div>
                  </div>
                </div>
                <div class="group/item flex gap-5 p-6 rounded-2xl bg-slate-800/20 border border-slate-800 hover:border-indigo-500/30 hover:bg-slate-800/40 transition-all duration-300">
                  <div class="text-indigo-500/30 font-black text-3xl font-mono leading-none group-hover/item:text-indigo-500/60 transition-colors">03</div>
                  <div class="space-y-2">
                    <div class="text-white font-bold tracking-widest uppercase font-mono">X (Longitude)</div>
                    <div class="text-sm text-slate-400 leading-relaxed font-medium font-monoitalic">경도 좌표값입니다. WGS84 좌표계를 기준으로 소수점 6자리 이상의 정밀도를 권장합니다.</div>
                  </div>
                </div>
                <div class="group/item flex gap-5 p-6 rounded-2xl bg-slate-800/20 border border-slate-800 hover:border-indigo-500/30 hover:bg-slate-800/40 transition-all duration-300">
                  <div class="text-indigo-500/30 font-black text-3xl font-mono leading-none group-hover/item:text-indigo-500/60 transition-colors">04</div>
                  <div class="space-y-2">
                    <div class="text-white font-bold tracking-widest uppercase font-mono">Y (Latitude)</div>
                    <div class="text-sm text-slate-400 leading-relaxed font-medium font-monoitalic">위도 좌표값입니다. WGS84 좌표계를 기준으로 소수점 6자리 이상의 정밀도를 권장합니다.</div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Bottom Footer Bar -->
            <div class="bg-indigo-500/5 px-8 py-5 border-t border-slate-800/80 text-center">
              <span class="text-[9px] text-slate-500 font-bold uppercase tracking-[0.5em] opacity-80">Precision Synthetic Intelligence & Geographical Data Modeling</span>
            </div>
          </div>
        </section>

      </div>

      <!-- Footer Info -->
      <footer class="flex flex-col items-center gap-6 pt-12 border-t border-slate-800/30">
        <div class="flex gap-8">
          <!-- <a href="#" class="text-slate-500 hover:text-indigo-400 transition-colors"><i class="pi pi-github text-xl" /></a> -->
          <!-- <a href="#" class="text-slate-500 hover:text-indigo-400 transition-colors"><i class="pi pi-discord text-xl" /></a> -->
          <!-- <a href="#" class="text-slate-500 hover:text-indigo-400 transition-colors"><i class="pi pi-twitter text-xl" /></a> -->
        </div>
        <p class="text-slate-600 text-xs font-black tracking-widest uppercase">
          &copy; 2024 Synthetic Data Modeler. High-Fidelity Simulation Tool.
        </p>
      </footer>

    </div>
  </div>
</template>

<script setup>
definePageMeta({
  middleware: null
})

// Log functionality kept for debugging if needed
const { $log } = useNuxtApp();
if ($log) {
  $log.info('info', 'Help documentation page initialized')
}
</script>

<style scoped>
.font-monoitalic {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  font-style: italic;
}

/* Custom scrollbar for code blocks */
::-webkit-scrollbar {
  height: 6px;
}
::-webkit-scrollbar-track {
  background: transparent;
}
::-webkit-scrollbar-thumb {
  background: #1e293b;
  border-radius: 10px;
}
::-webkit-scrollbar-thumb:hover {
  background: #334155;
}
</style>
