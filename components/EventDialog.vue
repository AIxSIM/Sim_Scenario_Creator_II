<template>
  <Dialog v-model:visible="dialogVisible" modal :showHeader="false"
    class="w-full max-w-lg border-0 bg-transparent shadow-none" :pt="{
      root: 'border-none bg-transparent shadow-none',
      mask: 'backdrop-blur-md bg-slate-950/60',
      content: 'p-0 bg-transparent rounded-2xl overflow-hidden'
    }">
    <div class="bg-slate-900 border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl transition-all duration-300">
      <div class="relative p-6 pb-4" :class="isEdit ? 'bg-gradient-to-br from-amber-500/10 to-transparent' : 'bg-gradient-to-br from-indigo-500/10 to-transparent'">
        <div class="flex items-center gap-4">
          <div class="w-11 h-11 rounded-xl bg-slate-800 flex items-center justify-center border border-slate-700" :class="accentTextClass">
            <i :class="isEdit ? 'pi pi-pencil text-lg' : 'pi pi-plus text-lg'"></i>
          </div>
          <div>
            <h2 class="text-lg font-black text-white tracking-tight uppercase">{{ isEdit ? 'Edit Event' : 'New Event' }}</h2>
            <p class="text-xs text-slate-400 mt-0.5">{{ isEdit ? '이벤트 정보를 수정합니다.' : '새로운 시나리오 이벤트를 생성합니다.' }}</p>
          </div>
        </div>
        <button type="button" @click="dialogVisible = false" class="absolute top-6 right-6 w-8 h-8 flex items-center justify-center rounded-xl bg-slate-800/50 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 transition-all border border-slate-700/50 cursor-pointer active:scale-90"><i class="pi pi-times text-xs"></i></button>
      </div>

      <div v-if="scenarioStartTime || scenarioEndTime" class="flex-shrink-0 px-3 py-2 flex items-center gap-2 border-b border-slate-700/30">
        <div class="flex items-center gap-1.5 text-xs font-bold text-yellow-400/80">시뮬레이션 시간 <i class="pi pi-calendar text-sm opacity-60"></i><span>{{ formatDate(scenarioStartTime) }}</span><span class="text-slate-600">~</span><span>{{ formatDate(scenarioEndTime) }}</span></div>
      </div>

      <form @submit.prevent="submit">
        <div class="p-6 pt-2 space-y-4">
          <div class="space-y-1.5">
            <label class="text-xs font-bold uppercase tracking-widest ml-1" :class="accentLabelClass">Title</label>
            <div class="relative"><i class="pi pi-bookmark absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i><input v-model="form.title" class="w-full pl-9 pr-4 py-3 border-slate-700/20 !text-white rounded-xl bg-slate-800 focus:ring-0 focus:bg-slate-800 transition-all placeholder:text-slate-600 font-semibold text-sm outline-none" :class="focusBorderClass" autocomplete="off" placeholder="이벤트 이름을 입력하세요" maxlength="50" /></div>
          </div>
          <div class="space-y-1.5">
            <label class="text-xs font-bold uppercase tracking-widest ml-1" :class="accentLabelClass">Event Type</label>
            <div class="flex gap-1.5"><button type="button" v-for="opt in eventTypeOptions" :key="opt.value" @click="form.eventType = opt.value" class="flex-1 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all border cursor-pointer active:scale-[0.97]" :class="form.eventType === opt.value ? opt.activeClass : 'bg-slate-800/50 text-slate-500 border-slate-700/50 hover:border-slate-600'">{{ opt.label }}</button></div>
          </div>
          <div class="space-y-1.5">
            <label class="text-xs font-bold uppercase tracking-widest ml-1" :class="accentLabelClass">Start Time</label>
            <div class="relative"><i class="pi pi-clock absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i><input v-model="form.startTime" type="datetime-local" class="w-full pl-9 pr-4 py-3 border-slate-700/20 !text-white rounded-xl bg-slate-800 focus:ring-0 focus:bg-slate-800 transition-all placeholder:text-slate-600 font-semibold text-sm outline-none disabled:cursor-not-allowed disabled:opacity-60" :class="focusBorderClass" autocomplete="off" :disabled="isScenarioTimeLocked" :min="boundsMin" :max="boundsMax" /></div>
          </div>
          <div class="space-y-1.5">
            <label class="text-xs font-bold uppercase tracking-widest ml-1" :class="accentLabelClass">End Time</label>
            <div class="relative"><i class="pi pi-clock absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i><input v-model="form.endTime" type="datetime-local" class="w-full pl-9 pr-4 py-3 border-slate-700/20 !text-white rounded-xl bg-slate-800 focus:ring-0 focus:bg-slate-800 transition-all placeholder:text-slate-600 font-semibold text-sm outline-none disabled:cursor-not-allowed disabled:opacity-60" :class="focusBorderClass" autocomplete="off" :disabled="isScenarioTimeLocked" :min="form.startTime || boundsMin" :max="boundsMax" /></div>
          </div>
          <div v-if="hasScenarioTimeline && form.startTime && form.endTime && !isScenarioTimeLocked" class="pt-0 pb-2 space-y-2">
            <div class="flex items-center justify-between text-[10px] font-mono text-slate-500"><span>{{ formatDate(scenarioStartTime) }}</span><span class="text-yellow-400/70 font-bold uppercase tracking-wider">시뮬레이션 시간</span><span>{{ formatDate(scenarioEndTime) }}</span></div>
            <Slider :modelValue="sliderRange" @update:modelValue="onSliderChange" :min="sliderMin" :max="sliderMax" :step="60000" range class="w-full" />
            <div class="flex items-center justify-between text-[10px] font-mono"><span class="text-lime-300">{{ dayjs(form.startTime).format('MM/DD HH:mm') }}</span><span :class="isEdit ? 'text-amber-300' : 'text-indigo-300'">{{ dayjs(form.endTime).format('MM/DD HH:mm') }}</span></div>
          </div>
          <div v-if="form.startTime && form.endTime" class="px-6 pt-0 flex items-center justify-center gap-1.5 text-[10px] font-mono font-bold text-slate-500"><i class="pi pi-clock text-[8px] opacity-60"></i><span>Duration: {{ durationSeconds(form.startTime, form.endTime) }}s</span></div>
        </div>
        <div class="p-6 pt-2 pb-6 flex gap-2">
          <button type="button" @click="dialogVisible = false" class="flex-1 py-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-xs transition-all border border-slate-700/50 cursor-pointer active:scale-[0.98] uppercase tracking-wider">Cancel</button>
          <button type="submit" :disabled="!form.title" class="flex-[2] py-3 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs transition-all border-none cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98] uppercase tracking-wider" :class="submitButtonClass"><span>{{ isEdit ? 'Save Changes' : 'Create Event' }}</span><i class="pi pi-check text-xs"></i></button>
        </div>
      </form>
    </div>
  </Dialog>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'

type EventDialogMode = 'create' | 'edit'
type EventForm = { title: string; eventType: string; startTime: string; endTime: string }

const props = withDefaults(defineProps<{
  visible: boolean
  mode: EventDialogMode
  event?: Record<string, any> | null
  scenarioStartTime?: string
  scenarioEndTime?: string
}>(), { event: null, scenarioStartTime: '', scenarioEndTime: '' })
const emit = defineEmits<{ 'update:visible': [visible: boolean]; submit: [form: EventForm] }>()

const eventTypeOptions = [
  { value: 'road_management', label: '도로관리', activeClass: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' },
  { value: 'road_control', label: '도로통제', activeClass: 'bg-rose-500/20 text-rose-400 border-rose-500/40' },
  { value: 'traffic_demand_management', label: '교통수요관리', activeClass: 'bg-amber-500/20 text-amber-400 border-amber-500/40' },
]
const form = reactive<EventForm>({ title: '', eventType: '', startTime: '', endTime: '' })
const sliderRange = ref<number[]>([0, 0])
const isEdit = computed(() => props.mode === 'edit')
const dialogVisible = computed({ get: () => props.visible, set: (value) => emit('update:visible', value) })
const accentTextClass = computed(() => isEdit.value ? 'text-amber-400' : 'text-indigo-400')
const accentLabelClass = computed(() => isEdit.value ? 'text-amber-400/80' : 'text-indigo-400/80')
const focusBorderClass = computed(() => isEdit.value ? 'focus:border-amber-500/50' : 'focus:border-indigo-500/50')
const submitButtonClass = computed(() => isEdit.value ? 'bg-amber-600 hover:bg-amber-500 shadow-[0_8px_16px_-8px_rgba(245,158,11,0.5)]' : 'bg-indigo-600 hover:bg-indigo-500 shadow-[0_8px_16px_-8px_rgba(99,102,241,0.5)]')
const boundsMin = computed(() => props.scenarioStartTime ? dayjs(props.scenarioStartTime).format('YYYY-MM-DDTHH:mm') : '')
const boundsMax = computed(() => props.scenarioEndTime ? dayjs(props.scenarioEndTime).format('YYYY-MM-DDTHH:mm') : '')
const sliderMin = computed(() => props.scenarioStartTime ? dayjs(props.scenarioStartTime).valueOf() : 0)
const sliderMax = computed(() => props.scenarioEndTime ? dayjs(props.scenarioEndTime).valueOf() : 0)
const hasScenarioTimeline = computed(() => dayjs(props.scenarioStartTime).isValid() && dayjs(props.scenarioEndTime).isValid() && dayjs(props.scenarioEndTime).isAfter(dayjs(props.scenarioStartTime)))
const isScenarioTimeLocked = computed(() => form.eventType === 'road_management')

function initializeForm() {
  const event = props.event
  form.title = isEdit.value ? event?.title || '' : ''
  form.eventType = isEdit.value ? event?.eventType || '' : 'road_management'
  form.startTime = isEdit.value && event?.startTime ? dayjs(event.startTime).format('YYYY-MM-DDTHH:mm') : boundsMin.value
  form.endTime = isEdit.value && event?.endTime ? dayjs(event.endTime).format('YYYY-MM-DDTHH:mm') : boundsMax.value
  syncSliderRange()
}
function setTimeToScenarioTime() { form.startTime = boundsMin.value; form.endTime = boundsMax.value }
function syncSliderRange() {
  const startMs = dayjs(form.startTime).valueOf()
  const endMs = dayjs(form.endTime).valueOf()
  if (Number.isFinite(startMs) && Number.isFinite(endMs) && sliderMin.value > 0 && sliderMax.value > sliderMin.value) sliderRange.value = [startMs, endMs]
}
function onSliderChange(value: number | number[]) {
  if (Array.isArray(value) && value.length === 2) {
    form.startTime = dayjs(value[0]).format('YYYY-MM-DDTHH:mm')
    form.endTime = dayjs(value[1]).format('YYYY-MM-DDTHH:mm')
  }
}
function submit() { if (isScenarioTimeLocked.value) setTimeToScenarioTime(); emit('submit', { ...form }) }
function formatDate(date: string | undefined) { return date ? dayjs(date).format('MM/DD HH:mm') : '---' }
function durationSeconds(from: string | undefined, to: string | undefined) { return from && to ? dayjs(to).diff(dayjs(from), 'second') : 0 }

watch(() => props.visible, (visible) => { if (visible) initializeForm() })
watch(() => form.eventType, (eventType) => { if (eventType === 'road_control') setTimeToScenarioTime() })
watch(() => [form.startTime, form.endTime], syncSliderRange)
</script>
