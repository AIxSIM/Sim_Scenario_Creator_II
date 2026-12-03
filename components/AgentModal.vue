<template>
  <div v-if="isVisible" class="modal-overlay">
    <div class="modal-content border-emerald-500/20 shadow-emerald-500/5" @click.stop>
      <div class="flex items-center gap-3 mb-3 border-b border-slate-800 pb-4">
        <div class="w-1.5 h-6 bg-emerald-500 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.3)]"></div>
        <h3 class="!m-0">{{ isEdit ? "에이전트 수정" : "에이전트 등록" }}</h3>
      </div>

      <form @submit.prevent="$emit('save')">
        <div class="form-group">
          <label>에이전트 명</label>
          <input v-model="agent.name" type="text" required placeholder="e.g., Morning Commuters" />
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div class="form-group">
            <label>차량 대수</label>
            <div class="relative">
              <input v-model.number="agent.volume" type="number" min="1" class="!pl-10" />
              <i class="pi pi-car absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-xs"></i>
            </div>
          </div>
          <div class="form-group">
            <label>동작 시간(초)</label>
            <input v-model.number="agent.duration" type="number" min="1" />
          </div>
        </div>

        <div class="form-group">
          <label>노트</label>
          <textarea v-model="agent.description" placeholder="Any specific characteristics..."></textarea>
        </div>

        <div class="bg-slate-900/40 p-4 rounded-2xl border border-slate-800/50 mb-6">
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group !mb-0">
              <label class="!text-[10px]">시작 시간</label>
              <input v-model="agent.startTime" type="datetime-local" required class="!py-1.5 !px-2 !text-xs" />
            </div>
            <div class="form-group !mb-0">
              <label class="!text-[10px]">종료 시간</label>
              <input v-model="agent.endTime" type="datetime-local" required class="!py-1.5 !px-2 !text-xs" />
            </div>
          </div>

          <div v-if="hasScenarioTimeline" class="mt-4 space-y-2">
            <div class="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>{{ formatDate(scenarioStartTime) }}</span>
              <span class="text-emerald-400/80 font-bold">시뮬레이션 시간</span>
              <span>{{ formatDate(scenarioEndTime) }}</span>
            </div>
            <Slider :modelValue="sliderRange" @update:modelValue="onSliderChange" :min="sliderMin" :max="sliderMax" :step="60000" range class="w-full" />
            <div class="flex items-center justify-between text-[10px] font-mono">
              <span class="text-lime-300">{{ formatDate(agent.startTime) }}</span>
              <span class="text-emerald-300">{{ formatDate(agent.endTime) }}</span>
            </div>
          </div>
        </div>

        <div class="modal-actions border-t border-slate-800 pt-6">
          <button type="button" @click="$emit('close')" class="cancel-btn">취소</button>
          <button type="submit" class="save-btn !bg-emerald-600 !shadow-emerald-600/20">
            {{ isEdit ? "수정" : "등록" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from "dayjs";

const props = defineProps<{
  isVisible: boolean;
  isEdit: boolean;
  agent: any;
  scenarioStartTime?: string;
  scenarioEndTime?: string;
}>();

defineEmits<{
  (e: "close"): void;
  (e: "save"): void;
}>();

const sliderRange = ref<number[]>([0, 0]);
const sliderMin = computed(() => dayjs(props.scenarioStartTime).valueOf());
const sliderMax = computed(() => dayjs(props.scenarioEndTime).valueOf());
const hasScenarioTimeline = computed(() =>
  Number.isFinite(sliderMin.value) &&
  Number.isFinite(sliderMax.value) &&
  sliderMax.value > sliderMin.value,
);

function formatDate(date: string | undefined) {
  return date ? dayjs(date).format("MM/DD HH:mm") : "---";
}

function syncSliderRange() {
  if (!hasScenarioTimeline.value) return;

  const startTime = dayjs(props.agent?.startTime).valueOf();
  const endTime = dayjs(props.agent?.endTime).valueOf();
  const start = Number.isFinite(startTime) ? Math.min(Math.max(startTime, sliderMin.value), sliderMax.value) : sliderMin.value;
  const end = Number.isFinite(endTime) ? Math.min(Math.max(endTime, start), sliderMax.value) : sliderMax.value;

  sliderRange.value = [start, end];
}

function setAgentTimeToScenarioRange() {
  props.agent.startTime = dayjs(sliderMin.value).format("YYYY-MM-DDTHH:mm");
  props.agent.endTime = dayjs(sliderMax.value).format("YYYY-MM-DDTHH:mm");
}

function onSliderChange(value: number | number[]) {
  if (!Array.isArray(value) || value.length !== 2) return;

  props.agent.startTime = dayjs(value[0]).format("YYYY-MM-DDTHH:mm");
  props.agent.endTime = dayjs(value[1]).format("YYYY-MM-DDTHH:mm");
}

watch(() => props.isVisible, (isVisible) => {
  if (!isVisible || !hasScenarioTimeline.value) return;

  const startTime = dayjs(props.agent?.startTime).valueOf();
  const endTime = dayjs(props.agent?.endTime).valueOf();
  if (!Number.isFinite(startTime) || !Number.isFinite(endTime) || startTime < sliderMin.value || endTime > sliderMax.value || startTime > endTime) setAgentTimeToScenarioRange();
  syncSliderRange();
});
watch(
  () => [props.agent?.startTime, props.agent?.endTime, sliderMin.value, sliderMax.value],
  syncSliderRange,
);
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(2, 6, 23, 0.6);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1.5rem;
}

.modal-content {
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 1rem;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  padding: 2.5rem;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
}

.modal-content h3 {
  font-size: 1.5rem;
  font-weight: 800;
  color: white;
  margin-bottom: 2rem;
  letter-spacing: -0.025em;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  color: #94a3b8;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  background: #0f172a;
  border: 1px solid #334155;
  border-radius: 1rem;
  padding: 0.75rem 1rem;
  color: #f1f5f9;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #10b981;
  box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.2);
}

.modal-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 2.5rem;
}

.cancel-btn {
  padding: 0.75rem 1.5rem;
  border-radius: 1rem;
  background: #334155;
  color: #f1f5f9;
  font-weight: 700;
  font-size: 0.875rem;
  transition: opacity 0.2s;
  cursor: pointer;
}

.save-btn {
  padding: 0.75rem 2rem;
  border-radius: 1rem;
  background: #6366f1;
  color: white;
  font-weight: 800;
  font-size: 0.875rem;
  box-shadow: 0 10px 15px -3px rgba(99, 102, 241, 0.3);
  transition: all 0.2s;
  cursor: pointer;
}

.save-btn:hover {
  transform: translateY(-1px);
  box-shadow: 0 15px 20px -5px rgba(99, 102, 241, 0.4);
}
</style>
