<template>
  <div class="min-h-screen bg-[#0f172a] font-sans antialiased text-slate-200">
    <!-- Deep Dark Sophisticated Header -->
    <header
      class="sticky top-0 z-50 w-full border-b border-slate-800/50 bg-[#0f172a]/80 backdrop-blur-xl"
      v-if="false">
      <div class="max-w-[1920px] mx-auto px-5 h-14 flex items-center justify-between">
        <!-- Logo & Title Section -->
        <div class="flex items-center gap-4">
          <div class="relative flex items-center justify-center w-8 h-8 rounded-xl bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.4)]">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            <div class="absolute -inset-1 bg-indigo-500 rounded-xl blur opacity-20"></div>
          </div>
          <div class="flex flex-col leading-none">
            <span class="text-[9px] uppercase tracking-[0.25em] font-black text-indigo-400/80 mb-1">System Modeler</span>
            <h1 class="text-base font-bold tracking-tight text-white truncate">
              {{ projectTitle || 'Untitled Project' }}
            </h1>
          </div>
        </div>

        <!-- Action Items -->
        <div class="flex items-center gap-3">
          <div class="h-6 w-[1px] bg-slate-800 mx-2"></div>
          <button @click="confirmExit"
            class="group relative flex items-center justify-center w-9 h-9 rounded-xl border border-slate-700 bg-slate-800/50 hover:bg-rose-500/10 hover:border-rose-500/50 transition-all duration-300">
            <svg class="w-4 h-4 text-slate-400 group-hover:text-rose-500 transition-colors" fill="none"
              stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </header>

    <!-- Main Content Area -->
    <main class="relative bg-[#0f172a]">
      <slot />
    </main>
  </div>
</template>

<script setup>
const router = useRouter();
const route = useRoute();
const confirm = useConfirm();

const projectTitle = ref(route.query.projectTitle);

watch(
  () => route.query.projectTitle,
  (val) => {
    projectTitle.value = val
  },
  { immediate: true }
)

const confirmExit = () => {
  confirm.require({
    header: "종료 확인",
    message: "작업 중인 내용이 저장되지 않을 수 있습니다. 정말로 나가시겠습니까?",
    icon: "pi pi-exclamation-triangle",
    rejectProps: {
      label: "취소",
      severity: "secondary",
      text: true,
      size: "small",
    },
    acceptProps: {
      label: "나가기",
      severity: "danger",
      size: "small",
    },
    accept: () => {
      router.back();
    },
    reject: () => { },
  });
};
</script>

<style scoped>
/* Smooth transitions for theme switching or dynamic content */
.v-enter-active,
.v-leave-active {
  transition: opacity 0.3s ease;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
}
</style>
