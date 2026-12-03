<template>
  <div v-if="isVisible" class="modal-overlay">
    <div class="modal-content border-amber-500/20 shadow-amber-500/5" @click.stop>
      <div class="flex items-center gap-3 mb-6 border-b border-slate-800 pb-4">
        <div class="w-1.5 h-6 bg-amber-500 rounded-full"></div>
        <h3 class="!m-0">{{ isEdit ? "예외사건 편집" : "예외사건 생성" }}</h3>
      </div>
      <form @submit.prevent="$emit('save')">
        <div class="form-group">
          <label>이벤트 명</label>
          <input v-model="event.name" type="text" required placeholder="e.g., Road Closure A" />
        </div>
        <div class="form-group">
          <label>이벤트 타입</label>
          <div class="grid grid-cols-3 gap-2">
            <button
              v-for="option in eventTypeOptions"
              :key="option.value"
              type="button"
              :aria-pressed="event.eventType === option.value"
              class="event-type-btn"
              :class="event.eventType === option.value ? 'event-type-btn-selected' : 'event-type-btn-default'"
              @click="event.eventType = option.value"
            >
              {{ option.label }}
            </button>
          </div>
        </div>
        <div class="form-group">
          <label>이벤트 시간</label>
          <div v-if="hasScenarioTimeline" class="space-y-2">
            <div class="flex items-center justify-between text-[10px] font-mono text-slate-400">
              <span>{{ formatDate(scenarioStartTime) }}</span>
              <span class="text-amber-400/80 font-bold">시뮬레이션 시간</span>
              <span>{{ formatDate(scenarioEndTime) }}</span>
            </div>
            <Slider :modelValue="sliderRange" @update:modelValue="onSliderChange" :min="sliderMin" :max="sliderMax" :step="60000" range class="w-full" />
            <div class="flex items-center justify-between text-[10px] font-mono">
              <span class="text-lime-300">{{ formatDate(event.startDateTime) }}</span>
              <span class="text-amber-300">{{ formatDate(event.endDateTime) }}</span>
            </div>
          </div>
          <div v-else class="grid grid-cols-2 gap-4">
            <input v-model="event.startDateTime" type="datetime-local" required />
            <input v-model="event.endDateTime" type="datetime-local" required />
          </div>
        </div>

        <div v-if="event.eventAreaType === 'circle'" class="form-group">
          <label for="event-radius">반지름 (m)</label>
          <input
            id="event-radius"
            v-model.number="event.radius"
            type="number"
            min="1"
            step="0.01"
            required
          />
        </div>
        <div class="form-group">
          <label>색상 선택</label>
          <div class="">
            <input v-model="event.fillColor" type="color" class="!p-1 cursor-pointer" />
          </div>
        </div>
        <div class="modal-actions border-t border-slate-800 pt-6">
          <button type="button" @click="$emit('close')" class="cancel-btn">취소</button>
          <button type="submit" class="save-btn !bg-amber-600 !shadow-amber-600/20">
            {{ isEdit ? "수정" : "생성" }}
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
  event: any;
  scenarioStartTime?: string;
  scenarioEndTime?: string;
}>();

defineEmits<{
  (e: "close"): void;
  (e: "save"): void;
}>();

const eventTypeOptions = [
  { value: "nuclear_accident", label: "원전사고" },
  { value: "flooding", label: "침수사고" },
  { value: "traffic_accident", label: "교통사고" },
  { value: "road_construction", label: "도로공사" },
  { value: "large_event", label: "대형행사" },
  { value: "new_infrastructure", label: "신규_인프라" },
];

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

  const startTime = dayjs(props.event?.startDateTime).valueOf();
  const endTime = dayjs(props.event?.endDateTime).valueOf();
  const start = Number.isFinite(startTime) ? Math.min(Math.max(startTime, sliderMin.value), sliderMax.value) : sliderMin.value;
  const end = Number.isFinite(endTime) ? Math.min(Math.max(endTime, start), sliderMax.value) : sliderMax.value;

  sliderRange.value = [start, end];
}

function setEventTimeToScenarioRange() {
  props.event.startDateTime = dayjs(sliderMin.value).format("YYYY-MM-DDTHH:mm");
  props.event.endDateTime = dayjs(sliderMax.value).format("YYYY-MM-DDTHH:mm");
}

function onSliderChange(value: number | number[]) {
  if (!Array.isArray(value) || value.length !== 2) return;

  props.event.startDateTime = dayjs(value[0]).format("YYYY-MM-DDTHH:mm");
  props.event.endDateTime = dayjs(value[1]).format("YYYY-MM-DDTHH:mm");
}

watch(() => props.isVisible, (isVisible) => {
  if (!isVisible || !hasScenarioTimeline.value) return;

  const startTime = dayjs(props.event?.startDateTime).valueOf();
  const endTime = dayjs(props.event?.endDateTime).valueOf();
  if (!Number.isFinite(startTime) || !Number.isFinite(endTime) || startTime < sliderMin.value || endTime > sliderMax.value || startTime > endTime) setEventTimeToScenarioRange();
  syncSliderRange();
});
watch(() => [props.event?.startDateTime, props.event?.endDateTime, sliderMin.value, sliderMax.value], syncSliderRange);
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
  margin-bottom: 1.5rem;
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
  border-radius: 0.8rem;
  padding: 0.75rem 1rem;
  color: #f1f5f9;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: #f59e0b;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.2);
}

.form-group input::-webkit-calendar-picker-indicator {
  filter: invert(1);
  cursor: pointer;
}

.event-type-btn {
  padding: 0.75rem 0.5rem;
  border: 1px solid;
  border-radius: 0.8rem;
  font-size: 0.75rem;
  font-weight: 700;
  transition: all 0.2s;
  cursor: pointer;
}

.event-type-btn-default {
  background: #0f172a;
  border-color: #334155;
  color: #94a3b8;
}

.event-type-btn-default:hover {
  border-color: #64748b;
  color: #f1f5f9;
}

.event-type-btn-selected {
  background: rgba(245, 158, 11, 0.18);
  border-color: #f59e0b;
  color: #fbbf24;
  box-shadow: 0 0 0 2px rgba(245, 158, 11, 0.12);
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
