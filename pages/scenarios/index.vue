<template>
  <div class="flex flex-col gap-4 max-w-screen-2xl m-auto px-4 py-8">
    <NavButtons />
    <section class="flex flex-col gap-4">
      <!-- Section Header -->
      <div class="flex items-center md:flex-row md:items-end justify-between gap-4 border-slate-600/50 py-2 px-1">
        <div class="space-y-2">
          <h2 class="text-2xl font-black text-white tracking-tighter uppercase italic flex items-center gap-2">
            <span class="bg-indigo-500 rounded-full w-2 h-6"></span> 시나리오 목록
          </h2>
          <!-- <div class="flex items-center gap-2 mb-2">
            <span class="text-[10px] font-black uppercase tracking-wider text-indigo-400 opacity-80">Scenario Management</span>
          </div> -->
        </div>

        <!-- Toolbar -->
        <div class="flex flex-wrap items-center justify-end gap-3">
          <label class="relative block">
            <span class="sr-only">시나리오 검색</span>
            <i class="pi pi-search absolute left-4 top-1/2 -translate-y-1/2 text-xs text-slate-500"></i>
            <input
              v-model="searchQuery"
              type="search"
              class="h-12 w-64 rounded-2xl border border-slate-700/50 bg-slate-800/50 py-2 pl-10 pr-10 text-sm text-white outline-none transition-colors placeholder:text-slate-500 focus:border-indigo-500/60"
              placeholder="시나리오 검색"
            >
            <button
              v-if="searchQuery"
              type="button"
              class="absolute right-3 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-700 hover:text-white"
              aria-label="검색어 지우기"
              @click="searchQuery = ''"
            >
              <i class="pi pi-times text-xs"></i>
            </button>
          </label>
          <button @click.prevent="refreshScenarioList"
            class="w-12 h-12 flex items-center justify-center bg-slate-800/50 hover:bg-slate-700 text-slate-400 hover:text-white rounded-2xl border border-slate-700/50 transition-all active:scale-95 group"
            title="새로고침">
            <i class="pi pi-refresh group-hover:rotate-180 transition-transform duration-700"></i>
          </button>
          <button @click.prevent="visibleCreationDialog = true"
            class="h-12 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white border-none px-6 font-bold transition-all flex items-center gap-2 shadow-[0_10px_20px_-10px_rgba(99,102,241,0.5)] cursor-pointer active:scale-95 group">
            <i class="pi pi-plus group-hover:rotate-180 transition-transform duration-700"></i>
            <span>시나리오 생성</span>
          </button>
        </div>
      </div>

      <!-- Table Layout -->
      <div
        class="bg-slate-800/20- backdrop-blur-md rounded-2xl overflow-hidden border border-slate-800/50 shadow-2xl mb-20">
        <!-- Table Header -->
        <div
          class="hidden bg-slate-700/40 md:grid grid-cols-7 gap-4 px-8 py-4 border-b border-slate-800/50">
          <div class="text-indigo-300/80 font-black uppercase text-sm text-center tracking-widest">사건유형</div>
          <div class="text-indigo-300/80 font-black uppercase text-sm text-center tracking-widest">시나리오 명</div>
          <div class="text-indigo-300/80 font-black uppercase text-sm text-center tracking-widest col-span-2">시뮬레이션 시간</div>
          <div class="text-indigo-300/80 font-black uppercase text-sm text-center tracking-widest">생성일</div>
          <div class="text-indigo-300/80 font-black uppercase text-sm text-center tracking-widest col-span-2">도구</div>
        </div>

        <!-- Table Body -->
        <div class="">
          <div v-for="scenario in pagedScenarios" :key="scenario.id"
            class="grid grid-cols-7 gap-4 px-8 py-3 hover:bg-indigo-500/5 transition-all duration-300 group/row border-b border-white/10 last:border-b-0"
            :title="scenario.id"
          >
            <div class="flex items-center justify-center gap-2 min-w-0">
              <span v-if="scenario.eventType"
                class="min-w-max text-sm font-bold px-2.5 py-1 rounded-lg border w-20 text-center tracking-widest"
                :class="[
                  eventBadgeClass(scenario.eventType)
                ]">
              {{ eventTypeLabel(scenario.eventType) }}
              </span>
              <span v-else class="text-xs text-slate-600 italic">---</span>
            </div>
            <div class="flex items-center gap-1 truncate">
              <span class="font-black text-white group-hover/row:text-indigo-400 transition-colors uppercase"> {{ scenario.name }} </span>
            </div>
            <div class="flex items-center justify-center gap-2 col-span-2">
              <span class="text-sm font-mono text-yellow-400/70 tracking-tight truncate">
                {{ scenario.startDate ? toKST(scenario.startDate) : '---' }} ~ {{ scenario.endDate ? toKST(scenario.endDate) : '---' }}
              </span>
              <!-- <span class="text-sm font-mono text-emerald-400/90 tracking-tight">
                {{ scenario.startDate && scenario.endDate ? durationSeconds(scenario.startDate, scenario.endDate) : '---' }}(s)
              </span> -->
            </div>
            <div class="flex items-center justify-center gap-2">
              <span class="text-sm font-mono tracking-tight truncate">
                {{ toKST(scenario.created) }}
              </span>
            </div>
            <div class="flex items-center justify-center gap-2 col-span-2 min-w-max">
              <button @click="duplicateScenario(scenario.id)"
                class="group h-9 px-4 min-w-max flex items-center justify-center gap-1.5 bg-indigo-500/10 hover:bg-indigo-600 text-slate-400 hover:text-white rounded-xl text-sm font-bold border border-slate-700/50 hover:border-indigo-500/30 transition-all active:scale-95 cursor-pointer"
                title="정보 수정"
              >
                <i class="pi pi-copy text-xs group-hover:scale-150 transition-all"></i>
                <span class="hidden sm:inline truncate">복제</span>
              </button>
              <nuxt-link
                v-if="deletingGroupId !== scenario.id"
                :to="{ path: `/scenarios/${scenario.id}`, query: { name: scenario.name, description: scenario.description } }"
                class="group h-9 px-4 min-w-max flex items-center justify-center gap-1.5 bg-indigo-500/10 hover:bg-indigo-600 text-slate-400 hover:text-white rounded-xl text-sm font-bold border border-slate-700/50 hover:border-indigo-500/30 transition-all active:scale-95 cursor-pointer"
                title="편집">
                <i class="pi pi-pencil text-[10px] group-hover:scale-150 transition-all"></i>
                <span class="hidden sm:inline truncate">편집</span>
              </nuxt-link>
              <template v-if="deletingGroupId === scenario.id">
                <button @click="executeDelete(scenario.id)"
                  class="h-9 px-3 flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold border border-emerald-500 transition-all active:scale-95 cursor-pointer"
                  title="확인">
                  <i class="pi pi-check text-[10px]"></i>
                  <span class="hidden sm:inline truncate">예</span>
                </button>
                <button @click="deletingGroupId = null"
                  class="h-9 px-3 flex items-center justify-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded-xl text-sm font-bold border border-slate-700/50 transition-all active:scale-95 cursor-pointer"
                  title="취소">
                  <i class="pi pi-times text-[10px]"></i>
                  <span class="hidden sm:inline truncate">아니오</span>
                </button>
              </template>
              <button v-else @click="deletingGroupId = scenario.id"
                class="group h-9 px-4 min-w-max flex items-center justify-center gap-1.5 bg-indigo-500/10 hover:bg-orange-600 text-slate-400 hover:text-white rounded-xl text-sm font-bold border border-slate-700/50 hover:border-indigo-500/30 transition-all active:scale-95 cursor-pointer"
                title="삭제">
                <i class="pi pi-times text-[10px] group-hover:scale-150 transition-all"></i>
                <!-- <span class="hidden sm:inline truncate">삭제</span> -->
              </button>
            </div>
          </div>
          <div
            v-if="filteredScenarios.length === 0"
            class="px-8 py-12 text-center text-sm text-slate-500"
          >
            {{ searchQuery ? '검색 결과가 없습니다.' : '시나리오가 없습니다.' }}
          </div>
        </div>

        <div
          v-if="filteredScenarios.length > 0"
          class="flex flex-col gap-3 border-t border-slate-800/50 px-6 py-4 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{{ pageStart }}–{{ pageEnd }} / {{ filteredScenarios.length }}개</span>
          <div class="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              class="flex h-9 min-w-9 items-center justify-center rounded-xl border border-slate-700/50 bg-slate-800/50 px-3 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              :disabled="currentPage === 1"
              aria-label="이전 페이지"
              @click="currentPage -= 1"
            >
              <i class="pi pi-angle-left text-xs"></i>
            </button>
            <span class="min-w-16 text-center font-mono text-xs text-slate-300">{{ currentPage }} / {{ totalPages }}</span>
            <button
              type="button"
              class="flex h-9 min-w-9 items-center justify-center rounded-xl border border-slate-700/50 bg-slate-800/50 px-3 transition-colors hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              :disabled="currentPage === totalPages"
              aria-label="다음 페이지"
              @click="currentPage += 1"
            >
              <i class="pi pi-angle-right text-xs"></i>
            </button>
          </div>
        </div>
      </div>

    </section>
  </div>

  <ScenarioCreateModal
    v-model:visible="visibleCreationDialog"
    @created="refreshScenarioList"
  />

  <ScenarioUpdateModal
    v-model:visible="visibleGroupUpdateDialog"
    :group="selectedGroup"
    @updated="refresh()"
  />
</template>

<script setup>
definePageMeta({
  hideNavbar: true
})

import dayjs from 'dayjs'
import { useToast } from 'primevue/usetoast'
const toKST = date => dayjs(date).format('YYYY-MM-DD HH:mm')
const durationSeconds = (start, end) => dayjs(end).diff(dayjs(start), 'second')

const eventTypeLabel = (type) => {
  return { nuclear: '원전', flooding: '침수', traffic: '도로교통' }[type] || type
}
const eventBadgeClass = (type) => {
  const map = {
    nuclear: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    flooding: 'bg-sky-500/10 text-sky-400 border-sky-500/20',
    traffic: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  }
  return map[type] || 'bg-slate-500/10 text-slate-400 border-slate-500/20'
}

const toast = useToast()

const visibleCreationDialog = ref(false)
const visibleGroupUpdateDialog = ref(false)
const listLayout = ref('table')
const deletingGroupId = ref(null)
const selectedGroup = ref(null)
const searchQuery = ref('')
const currentPage = ref(1)
const pageSize = 10

const config = useRuntimeConfig()

const SCENARIO_BASE_URL = config.public.SCENARIO_BASE_URL
const API_EXPORT_BASE_URL = config.public.API_EXPORT_BASE_URL

const { data: scenarios, refresh } = await useFetch(SCENARIO_BASE_URL, {})

const sortedScenarios = computed(() =>
  [...(scenarios.value || [])].sort(
    (a, b) => (Date.parse(b.created || '') || 0) - (Date.parse(a.created || '') || 0),
  ),
)

const filteredScenarios = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  if (!query) return sortedScenarios.value

  return sortedScenarios.value.filter((scenario) =>
    [
      scenario.name,
      scenario.description,
      scenario.id,
      eventTypeLabel(scenario.eventType),
    ].some((value) => String(value || '').toLowerCase().includes(query)),
  )
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredScenarios.value.length / pageSize)))
const pagedScenarios = computed(() => {
  const start = (currentPage.value - 1) * pageSize
  return filteredScenarios.value.slice(start, start + pageSize)
})
const pageStart = computed(() => (currentPage.value - 1) * pageSize + 1)
const pageEnd = computed(() => Math.min(currentPage.value * pageSize, filteredScenarios.value.length))

watch(searchQuery, () => {
  currentPage.value = 1
})

watch(totalPages, (pages) => {
  if (currentPage.value > pages) currentPage.value = pages
})

async function refreshScenarioList(resetPage = true) {
  if (resetPage) currentPage.value = 1
  await refresh()
}

async function exportScenario(group) {
  console.log('export scenario')
  console.log(JSON.stringify(group, false, 2))
  const { data } = await $fetch(API_EXPORT_BASE_URL, {
    method: 'POST',
    body: {
      group
    }
  })
  console.log(data.value)
}

async function duplicateScenario(existingScenarioId) {
  await $fetch(SCENARIO_BASE_URL, {
    method: 'POST',
    query: {
      isCopyMode: "true",
      existingScenarioId: existingScenarioId
    },
  })
  await refreshScenarioList()
}

async function deleteScenario(id) {
  return $fetch(`${SCENARIO_BASE_URL}/${id}`, {
    method: 'DELETE'
  })
}

async function executeDelete(id) {
  try {
    await deleteScenario(id)
    deletingGroupId.value = null
    toast.add({
      severity: 'info',
      summary: '삭제됨',
      detail: `시나리오${id}가 삭제되었습니다.`,
      life: 3000,
      group: 'br'
    })
    await refreshScenarioList(false)
  } catch(err) {
    toast.add({
      severity: 'error',
      summary: '삭제 실패',
      detail: `시나리오${id} 삭제에 실패했습니다.`,
      life: 3000,
      group: 'br'
    })
  }
}
</script>
