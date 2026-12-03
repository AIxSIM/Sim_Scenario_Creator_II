<!-- 새로운 시나리오 등록을 위한 다이얼로그 컴포넌트 -->
<template>
  <Dialog v-model:visible="isVisible" modal :showHeader="false"
    class="w-full max-w-xl border-0 bg-transparent shadow-none" :pt="{
      root: 'border-none bg-transparent shadow-none',
      mask: 'backdrop-blur-md bg-slate-950/60',
      content: 'p-0 bg-transparent rounded-3xl overflow-hidden'
    }">
    <div
      class="bg-slate-900 border border-slate-700/50 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl transition-all duration-300">
      <div class="relative p-8 pb-6 bg-gradient-to-br from-indigo-500/10 to-transparent">
        <div class="flex items-center gap-5">
          <div class="relative group">
            <div
              class="absolute -inset-2 bg-indigo-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity duration-500">
            </div>
            <div
              class="relative w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center text-indigo-400 border border-slate-700 shadow-xl">
              <i class="pi pi-folder-plus text-2xl group-hover:scale-110 transition-transform duration-300"></i>
            </div>
          </div>
          <div class="flex flex-col">
            <h2 class="text-2xl font-black text-white tracking-tight uppercase">New Scenario</h2>
            <p class="text-sm text-slate-400 mt-1">새로운 예외상황 시나리오 생성</p>
          </div>
        </div>
        <button @click="isVisible = false"
          class="absolute top-8 right-8 w-10 h-10 flex items-center justify-center rounded-2xl bg-slate-800/50 text-slate-400 hover:bg-rose-500/20 hover:text-rose-400 transition-all border border-slate-700/50 cursor-pointer active:scale-95 group">
          <i class="pi pi-times text-xs group-hover:rotate-90 transition-transform duration-300"></i>
        </button>
      </div>

      <form @submit.prevent="createScenario">
      <div class="p-8 pt-2 space-y-6">
        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <label class="text-sm font-black text-indigo-400/80 uppercase tracking-widest ml-1">시나리오 명</label>
            <span class="text-xs text-slate-500 font-mono">{{ scenarioName.length }}/50</span>
          </div>
          <div class="relative group">
            <div
              class="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl opacity-0 group-focus-within:opacity-20 transition-opacity blur">
            </div>
            <div class="relative flex items-center">
              <i class="pi pi-bookmark absolute left-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors"></i>
              <InputText v-model="scenarioName"
                class="w-full pl-11 pr-4 py-3.5 bg-slate-800/50 border-slate-700/50 !text-slate-100 rounded-xl focus:ring-0 focus:border-indigo-500/50 focus:bg-slate-800 focus:!text-white transition-all placeholder:text-slate-600 outline-none resize-none"
                autocomplete="off" placeholder="ex) 원전사고 대피 시나리오" autofocus maxlength="50"
              />
            </div>
          </div>
        </div>

        <div class="space-y-2.5">
          <label class="text-sm font-black text-indigo-400/80 uppercase tracking-widest ml-1">설명</label>
          <div class="relative group">
            <div
              class="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl opacity-0 group-focus-within:opacity-20 transition-opacity blur">
            </div>
            <div class="relative">
              <i class="pi pi-align-left absolute left-4 top-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors"></i>
              <Textarea v-model="groupDescription" rows="4" autoResize
                class="w-full pl-11 pr-4 py-3.5 bg-slate-800/50 border-slate-700/50 !text-slate-100 rounded-xl focus:ring-0 focus:border-indigo-500/50 focus:bg-slate-800 focus:!text-white transition-all placeholder:text-slate-600 outline-none resize-none"
                autocomplete="off" placeholder="시나리오 설명"
              />
            </div>
          </div>
        </div>

        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <label class="text-sm font-black text-indigo-400/80 uppercase tracking-widest ml-1">시작일 / 시작시간</label>
          </div>
          <div class="relative group">
            <div
              class="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl opacity-0 group-focus-within:opacity-20 transition-opacity blur">
            </div>
            <div class="relative grid grid-cols-2 gap-3">
              <div class="relative flex items-center">
                <i
                  class="pi pi-calendar absolute left-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors z-10"></i>
                <input type="date" v-model="startDate"
                  class="w-full pl-11 py-3.5 bg-slate-800/50 border-slate-700/20 !text-white rounded-xl focus:ring-0 focus:border-indigo-500/50 focus:bg-slate-800 transition-all placeholder:text-slate-600 font-semibold [color-scheme:dark]"
                  autocomplete="off" />
              </div>
              <div class="relative flex items-center">
                <i
                  class="pi pi-clock absolute left-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors z-10"></i>
                <input type="time" v-model="startTime"
                  class="w-full pl-11 py-3.5 bg-slate-800/50 border-slate-700/20 !text-white rounded-xl focus:ring-0 focus:border-indigo-500/50 focus:bg-slate-800 transition-all placeholder:text-slate-600 font-semibold [color-scheme:dark]"
                  autocomplete="off" />
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <label class="text-sm font-black text-indigo-400/80 uppercase tracking-widest ml-1">종료일 / 종료시간</label>
          </div>
          <div class="relative group">
            <div
              class="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl opacity-0 group-focus-within:opacity-20 transition-opacity blur">
            </div>
            <div class="relative grid grid-cols-2 gap-3">
              <div class="relative flex items-center">
                <i
                  class="pi pi-calendar absolute left-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors z-10"></i>
                <input type="date" v-model="endDate"
                  class="w-full pl-11 py-3.5 bg-slate-800/50 border-slate-700/20 !text-white rounded-xl focus:ring-0 focus:border-indigo-500/50 focus:bg-slate-800 transition-all placeholder:text-slate-600 font-semibold [color-scheme:dark]"
                  autocomplete="off" />
              </div>
              <div class="relative flex items-center">
                <i
                  class="pi pi-clock absolute left-4 text-slate-500 group-focus-within:text-indigo-400 transition-colors z-10"></i>
                <input type="time" v-model="endTime"
                  class="w-full pl-11 py-3.5 bg-slate-800/50 border-slate-700/20 !text-white rounded-xl focus:ring-0 focus:border-indigo-500/50 focus:bg-slate-800 transition-all placeholder:text-slate-600 font-semibold [color-scheme:dark]"
                  autocomplete="off" />
              </div>
            </div>
          </div>
        </div>

        <div class="space-y-2.5">
          <label class="text-sm font-black text-indigo-400/80 uppercase tracking-widest ml-1">사건유형</label>
          <div class="flex gap-2">
            <button v-for="opt in eventTypeOptions" :key="opt.value"
              type="button"
              @click="eventType = opt.value"
              :class="[
                'flex-1 h-11 rounded-xl text-sm font-bold transition-all active:scale-[0.98] cursor-pointer border',
                eventType === opt.value
                  ? 'bg-indigo-600 text-white border-indigo-500 shadow-lg shadow-indigo-600/20'
                  : 'bg-slate-800/50 text-slate-400 hover:text-white border-slate-700/50 hover:border-indigo-500/30'
              ]">
              {{ opt.label }}
            </button>
          </div>
        </div>

        <div class="space-y-2.5">
          <div class="flex items-center justify-between">
            <label class="text-sm font-black text-indigo-400/80 uppercase tracking-widest ml-1">수요</label>
          </div>
          <div class="relative group">
            <div
              class="absolute -inset-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-xl opacity-0 group-focus-within:opacity-20 transition-opacity blur">
            </div>
            <div class="relative flex items-center">
              <InputText
                :key="inputKey"
                type="file"
                @change="handleDemandFile"
                class="text-xs w-full text-slate-400 file:mr-2 file:py-1 file:px-1 file:rounded-md file:border-0 file:text-xs file:font-black file:uppercase file:bg-indigo-500/10 file:text-indigo-400 hover:file:bg-indigo-500/20 transition-all cursor-pointer"
                autocomplete="off" placeholder="ex) 원전사고 대피 시나리오" autofocus maxlength="50" />
            </div>
          </div>
        </div>
      </div>

      <div class="p-8 pt-4 pb-10 flex gap-3">
        <button @click="isVisible = false"
          type="button"
          class="flex-1 py-4 rounded-2xl bg-slate-800/50 hover:bg-slate-800 text-slate-400 hover:text-white font-bold text-sm transition-all border border-slate-700/50 cursor-pointer active:scale-[0.98]">
          취소
        </button>
        <button type="submit" :disabled="!scenarioName"
          class="flex-1 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm transition-all shadow-[0_10px_20px_-10px_rgba(99,102,241,0.5)] border-none cursor-pointer flex items-center justify-center gap-2 active:scale-[0.98]">
          <span>생성</span>
        </button>
      </div>
      </form>
    </div>
  </Dialog>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'primevue/usetoast'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'created'])

const isVisible = computed({
  get: () => props.visible,
  set: (val) => emit('update:visible', val)
})

const toast = useToast()
const config = useRuntimeConfig()
const SCENARIO_BASE_URL = config.public.SCENARIO_BASE_URL

const scenarioName = ref('')
const groupDescription = ref('')
const eventType = ref('nuclear')

const toDateInput = (d = new Date()) => {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

const startDate = ref(toDateInput())
const startTime = ref('09:00')
const endDate = ref(toDateInput())
const endTime = ref('12:00')
const inputKey = ref(0)

const eventTypeOptions = [
  { label: '원전', value: 'nuclear' },
  { label: '침수', value: 'flooding' },
  { label: '도로교통', value: 'traffic' },
]

async function createScenario() {
  try {
    await $fetch(SCENARIO_BASE_URL, {
      method: 'POST',
      body: {
        name: scenarioName.value,
        description: groupDescription.value,
        scenarioIds: [],
        eventType: eventType.value,
        startDate: startDate.value ? `${startDate.value}T${startTime.value || '00:00'}` : undefined,
        endDate: endDate.value ? `${endDate.value}T${endTime.value || '23:59'}` : undefined,
        startTime: startDate.value ? `${startDate.value}T${startTime.value || '00:00'}` : undefined,
        endTime: endDate.value ? `${endDate.value}T${endTime.value || '23:59'}` : undefined,
      }
    })

    toast.add({
      severity: 'success',
      summary: '성공',
      detail: '시나리오가 생성되었습니다.',
      life: 3000,
      group: 'br'
    })

    emit('created')
    isVisible.value = false
  } catch (error) {
    console.error(error)
    toast.add({
      severity: 'error',
      summary: '실패',
      detail: '시나리오 생성 중 오류가 발생했습니다.',
      life: 3000,
      group: 'br'
    })
  } finally {
    resetForm()
  }
}

function resetForm() {
  scenarioName.value = ''
  groupDescription.value = ''
  eventType.value = 'nuclear'
  startDate.value = toDateInput()
  startTime.value = '09:00'
  endDate.value = toDateInput()
  endTime.value = '12:00'
  inputKey.value += 1
}

async function handleDemandFile(e) {
  const file = e.target.files[0]
  if (!file) {
    console.warn("파일이 없습니다.")
    return
  }

  const fileReader = new FileReader()
  fileReader.onload = async (e) => {
    const text = e.target.result
    console.log('file loaded')
  }
  fileReader.readAsText(file, "UTF-8")
}
</script>
