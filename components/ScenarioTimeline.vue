<!-- MapView 내 시나리오 타임라인 사이드바 컴포넌트 -->
<template>
  <div
    class="h-full flex flex-col bg-slate-900/95 backdrop-blur-md- border border-slate-700/50 shadow-2xl overflow-hidden rounded-xl">
    <!-- Header -->
    <div class="flex-shrink-0 px-3 py-2.5 bg-indigo-800/30 flex items-center justify-between gap-2">
      <div class="flex items-center gap-1 min-w-0 h-full">
        <span class="w-1 h-3 bg-slate-100 shrink-0"></span>
        <span class="text-xs font-black tracking-wider text-indigo-200">이벤트</span>
        <span class="text-xs text-lime-300">{{ formatDate(scenarioStartTime) }} ~ {{ formatDate(scenarioEndTime) }}</span>
      </div>
      <button @click="openCreateDialog()"
        class="group w-5 h-5 flex items-center justify-center rounded-lg bg-indigo-500/20 hover:bg-lime-500/30 text-indigo-200 hover:text-lime-300 border border-indigo-500/20 hover:border-indigo-500/40 transition-all cursor-pointer active:scale-90 shrink-0"
        title="이벤트 추가"
      >
        <i class="pi pi-plus text-[9px] font-bold transition-transform group-hover:rotate-90"></i>
      </button>
    </div>
    <!-- Scenario time bounds -->
    <!-- <div
      v-if="scenarioStartTime || scenarioEndTime"
      class="flex-shrink-0 px-3 py-2 flex items-center gap-2 border-b border-slate-700/30 bg-slate-600/80"
    >
      <div class="flex items-center gap-2 font-bold text-slate-100 text-[11px]">
        <div class="flex items-center gap-1">
          <span class="w-1 h-3 bg-slate-300 shrink-0"></span>
          <span class=""> 전체시간</span>
          <span class="text-lime-300">{{ formatDate(scenarioStartTime) }} ~ {{ formatDate(scenarioEndTime) }}</span>
        </div>
      </div>
    </div> -->
    <!-- Scrollable List (two-track layout) -->
    <div class="flex-1 overflow-y-auto p-2 space-y-3">
      <template v-for="track in eventTracks" :key="track.type">
        <div v-if="track.events.length" class="space-y-0">
          <div class="flex items-center gap-2 px-1 text-xs mb-1">
            <span class="w-2 h-2 rounded-full shrink-0" :class="track.headerDotClass"></span>
            <span class="font-black uppercase tracking-wide" :class="track.headerLabelClass">{{ track.label }} 트랙</span>
            <span class="font-mono text-slate-600">({{ track.events.length }})</span>
          </div>
          <div v-for="event in track.events" :key="event.id"
            class="group relative w-full px-3 py-1.5 rounded-lg cursor-pointer transition-all duration-200 overflow-hidden"
            :class="selectedEventId === event.id ? track.selectedClass : track.defaultClass"
            @click="selectEvent(event)"
            :title="event.id"
          >
            <div class="flex items-center gap-1.5">
              <div class="shrink-0 w-1 h-4 rounded border-2 transition-colors duration-300"
                :class="selectedEventId === event.id ? track.selectedMarkerClass : track.defaultMarkerClass"></div>
              <div class="min-w-0 flex-1 flex items-center gap-2">
                <div class="text-[11px] font-mono tracking-tight whitespace-nowrap transition-colors"
                  :class="selectedEventId === event.id ? 'text-yellow-400/90' : 'text-yellow-400/60 group-hover:text-yellow-400/80'">
                  {{ formatDate(event.startTime) }} ~ {{ formatDate(event.endTime) }}
                </div>
                <div class="flex items-center gap-1.5 min-w-0">
                  <div class="text-xs font-bold leading-tight truncate"
                    :class="selectedEventId === event.id ? track.selectedTitleClass : track.defaultTitleClass">
                    {{ event.title || 'Untitled' }}
                  </div>
                </div>
              </div>
              <div class="shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200" :class="{ 'opacity-100': selectedEventId === event.id }">
                <template v-if="deletingEventId === event.id">
                  <button @click.stop="executeDelete(event.id, scenarioId)"
                    class="w-7 h-7 flex items-center justify-center rounded-lg bg-emerald-600/80 hover:bg-emerald-500 text-white border border-emerald-500/50 transition-all active:scale-90" title="확인">
                    <i class="pi pi-check text-[10px]"></i>
                  </button>
                  <button @click.stop="deletingEventId = null"
                    class="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-700/80 hover:bg-slate-600 text-slate-300 border border-slate-600/50 transition-all active:scale-90" title="취소">
                    <i class="pi pi-times text-[10px]"></i>
                  </button>
                </template>
                <template v-else>
                  <button @click.stop="openEditDialog(event)"
                    class="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800/80 text-slate-500 border border-slate-700/50 transition-all active:scale-90"
                    :class="track.editButtonClass" title="수정">
                    <i class="pi pi-pencil text-[10px]"></i>
                  </button>
                  <button @click.stop="deletingEventId = event.id"
                    class="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-800/80 hover:bg-rose-500/20 text-slate-500 hover:text-rose-400 border border-slate-700/50 hover:border-rose-500/30 transition-all active:scale-90" title="삭제">
                    <i class="pi pi-trash text-[10px]"></i>
                  </button>
                </template>
              </div>
            </div>
            <div v-if="hasScenarioTimeline" class="mt-1 px-1 pb-1">
              <div class="mb-0.5 flex justify-between text-[9px] font-mono text-slate-500">
                <span>{{ formatDate(scenarioStartTime) }}</span>
                <span>{{ formatDate(scenarioEndTime) }}</span>
              </div>
              <div class="relative h-2">
                <div class="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-slate-600"></div>
                <div class="absolute left-0 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-500"></div>
                <div class="absolute right-0 top-1/2 h-1.5 w-1.5 translate-x-1/2 -translate-y-1/2 rounded-full bg-slate-500"></div>
                <div class="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full" :class="track.timelineClass" :style="eventTimelineStyle(event)"></div>
              </div>
            </div>
          </div>
        </div>
      </template>

      <!-- Empty state -->
      <div v-if="!events?.length"
        class="flex flex-col items-center justify-center py-10 text-slate-600 select-none">
        <i class="pi pi-inbox text-xl mb-1.5 opacity-20"></i>
        <span class="text-xs italic tracking-wide">No Events</span>
      </div>
    </div>
  </div>

  <EventDialog
    v-model:visible="visibleEventDialog"
    :mode="eventDialogMode"
    :event="editingEvent"
    :scenario-start-time="scenarioStartTime"
    :scenario-end-time="scenarioEndTime"
    @submit="saveEvent"
  />
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import { useToast } from 'primevue/usetoast'

const toast = useToast()
const config = useRuntimeConfig()
const eventsUrl = config.public.SCENARIO_EVENT_BASE_URL

const props = defineProps({
  selectedEventId: {
    type: String,
    default: null,
  },
  scenarioId: {
    type: String,
  },
  scenarioStartTime: {
    type: String,
    default: '',
  },
  scenarioEndTime: {
    type: String,
    default: '',
  },
})

const hasScenarioTimeline = computed(() => {
  const start = dayjs(props.scenarioStartTime)
  const end = dayjs(props.scenarioEndTime)
  return start.isValid() && end.isValid() && end.isAfter(start)
})

const emit = defineEmits(['select', 'delete'])

function selectEvent(event: any) {
  emit('select', event)
}

const { data: events, refresh: refreshEvents } = await useFetch(eventsUrl + '/' + props.scenarioId, {
  transform: (raw: any) => {
    if (Array.isArray(raw)) return raw
    if (raw?.scenario_events) return raw.scenario_events
    return []
  },
})

const roadEvents = computed(() => (events.value || []).filter((event: any) => event.eventType === 'road_management'))
const roadControlEvents = computed(() => (events.value || []).filter((event: any) => event.eventType === 'road_control'))
const trafficEvents = computed(() => (events.value || []).filter((event: any) => event.eventType === 'traffic_demand_management'))
const eventTracks = computed(() => [
  {
    type: 'road_management', label: '도로관리', events: roadEvents.value,
    headerDotClass: 'bg-emerald-400 shadow-[0_0_6px_#10b981]', headerLabelClass: 'text-emerald-400',
    selectedClass: 'bg-emerald-400/15 border-l border-r border-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.12)]', defaultClass: 'hover:bg-slate-600/40 border-l border-r border-lime-700/90',
    selectedMarkerClass: 'border-emerald-300 bg-emerald-400 shadow-[0_0_10px_#10b981] scale-110', defaultMarkerClass: 'border-slate-600 group-hover:border-emerald-500',
    selectedTitleClass: 'text-emerald-300', defaultTitleClass: 'text-white group-hover:text-emerald-400 transition-colors', editButtonClass: 'hover:bg-emerald-500/20 hover:text-emerald-400 hover:border-emerald-500/30', timelineClass: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]',
  },
  {
    type: 'road_control', label: '도로통제', events: roadControlEvents.value,
    headerDotClass: 'bg-rose-400 shadow-[0_0_6px_#fb7185]', headerLabelClass: 'text-rose-400',
    selectedClass: 'bg-rose-500/15 border-l border-r border-rose-500/30 shadow-[0_0_12px_rgba(244,63,94,0.12)]', defaultClass: 'hover:bg-slate-600/40 border-l border-r border-rose-500/30',
    selectedMarkerClass: 'border-rose-300 bg-rose-400 shadow-[0_0_10px_#fb7185] scale-110', defaultMarkerClass: 'border-slate-600 group-hover:border-rose-500',
    selectedTitleClass: 'text-rose-300', defaultTitleClass: 'text-white group-hover:text-rose-400 transition-colors', editButtonClass: 'hover:bg-rose-500/20 hover:text-rose-400 hover:border-rose-500/30', timelineClass: 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.8)]',
  },
  {
    type: 'traffic_demand_management', label: '교통수요관리', events: trafficEvents.value,
    headerDotClass: 'bg-amber-400 shadow-[0_0_6px_#f59e0b]', headerLabelClass: 'text-amber-400',
    selectedClass: 'bg-amber-600/15 border-l border-r border-amber-500/30 shadow-[0_0_12px_rgba(245,158,11,0.12)]', defaultClass: 'hover:bg-slate-600/40 border-l border-r border-amber-500/30',
    selectedMarkerClass: 'border-amber-300 bg-amber-400 shadow-[0_0_10px_#f59e0b] scale-110', defaultMarkerClass: 'border-slate-600 group-hover:border-amber-500',
    selectedTitleClass: 'text-amber-300', defaultTitleClass: 'text-white group-hover:text-amber-400 transition-colors', editButtonClass: 'hover:bg-amber-500/20 hover:text-amber-400 hover:border-amber-500/30', timelineClass: 'bg-amber-400 shadow-[0_0_6px_rgba(245,158,11,0.8)]',
  },
])

const visibleEventDialog = ref(false)
const eventDialogMode = ref<'create' | 'edit'>('create')
const editingEvent = ref<any>(null)

function openCreateDialog() {
  eventDialogMode.value = 'create'
  editingEvent.value = null
  visibleEventDialog.value = true
}

function openEditDialog(event: any) {
  eventDialogMode.value = 'edit'
  editingEvent.value = event
  visibleEventDialog.value = true
}

async function saveEvent(form: { title: string; eventType: string; startTime: string; endTime: string }) {
  const isEdit = eventDialogMode.value === 'edit'
  const eventId = editingEvent.value?.id

  try {
    await $fetch(isEdit ? `${eventsUrl}/${eventId}` : eventsUrl, {
      method: isEdit ? 'PUT' : 'POST',
      body: isEdit
        ? {
            title: form.title,
            eventType: form.eventType || undefined,
            startTime: form.startTime || undefined,
            endTime: form.endTime || undefined,
            scenarioId: props.scenarioId,
          }
        : {
            title: form.title.replace(/\s/g, ''),
            eventType: form.eventType || undefined,
            startTime: form.startTime || undefined,
            endTime: form.endTime || undefined,
            creator: 'admin',
            regions: [],
            scenarioId: props.scenarioId,
          },
    })
    visibleEventDialog.value = false
    toast.add({
      severity: 'success',
      summary: 'Success',
      detail: isEdit ? '이벤트가 수정되었습니다.' : '이벤트가 생성되었습니다.',
      life: 3000,
      group: 'br',
    })
  } catch (error) {
    console.error(error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: isEdit ? '이벤트 수정 중 오류가 발생했습니다.' : '이벤트 생성 중 오류가 발생했습니다.',
      life: 3000,
      group: 'br',
    })
  } finally {
    await refreshEvents()
  }
}

// --- Delete ---
const deletingEventId = ref<string | null>(null)

async function executeDelete(id: string, scenarioId: string = "") {
  try {
    await $fetch(`${eventsUrl}/${id}`, {
      method: 'DELETE',
      body: {
        scenarioId
      }
    })
    deletingEventId.value = null
    toast.add({
      severity: 'info',
      summary: 'Deleted',
      detail: '이벤트가 삭제되었습니다.',
      life: 3000,
      group: 'br',
    })
    await refreshEvents()
    emit('delete', id)
  } catch (error) {
    console.error(error)
    toast.add({
      severity: 'error',
      summary: 'Error',
      detail: '이벤트 삭제 중 오류가 발생했습니다.',
      life: 3000,
      group: 'br',
    })
  }
}

const formatDate = (date: string | undefined) =>
  date ? dayjs(date).format('MM/DD HH:mm') : '---'

function durationSeconds(from: string | undefined, to: string | undefined) {
  if (!from || !to) return 0
  return dayjs(to).diff(dayjs(from), 'second')
}

function eventTimelineStyle(event: any) {
  const scenarioStart = dayjs(props.scenarioStartTime).valueOf()
  const scenarioEnd = dayjs(props.scenarioEndTime).valueOf()
  const eventStart = dayjs(event.startTime).valueOf()
  const eventEnd = dayjs(event.endTime).valueOf()

  if (!Number.isFinite(eventStart) || !Number.isFinite(eventEnd)) {
    return { display: 'none' }
  }

  const scenarioDuration = scenarioEnd - scenarioStart
  const visibleStart = Math.min(Math.max(eventStart, scenarioStart), scenarioEnd)
  const visibleEnd = Math.min(Math.max(eventEnd, visibleStart), scenarioEnd)
  const left = ((visibleStart - scenarioStart) / scenarioDuration) * 100
  const width = ((visibleEnd - visibleStart) / scenarioDuration) * 100

  return {
    left: `${left}%`,
    width: `${Math.max(width, 0.5)}%`,
    maxWidth: `${100 - left}%`,
  }
}
</script>
