<template>
  <div
    class="group p-4 rounded-2xl bg-slate-800 border border-slate-700/30 hover:border-blue-400/50 hover:bg-slate-800/80 transition-all cursor-pointer"
    @click="$emit('click', event)"
  >
    <div class="flex justify-between items-center mb-3">
      <div class="flex items-center gap-2">
        <div
          class="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_currentColor]"
          :style="{ color: event.fillColor, backgroundColor: event.fillColor }"
        ></div>
        <h4 class="font-bold text-white text-sm tracking-tight group-hover:text-amber-500 transition-colors">{{ event.name }}</h4>
      </div>
      <div class="flex gap-1.5 scale-90 transition-all">
        <button
          type="button"
          @click.stop="$emit('toggle-visibility', event.id)"
          class="p-1.5 rounded-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          :class="isVisible
            ? 'bg-slate-700 hover:bg-slate-600 text-slate-300'
            : 'bg-slate-700/50 hover:bg-slate-600 text-slate-500'"
          :aria-pressed="isVisible"
          :aria-label="isVisible ? `${event.name} 지도에서 감추기` : `${event.name} 지도에서 보이기`"
          :title="isVisible ? '지도에서 감추기' : '지도에서 보이기'"
        >
          <i class="pi text-sm" :class="isVisible ? 'pi-eye' : 'pi-eye-slash'"></i>
        </button>
        <button
          type="button"
          @click.stop="$emit('edit', event)"
          class="p-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-300 transition-colors"
        >
          <i class="pi pi-pencil text-sm"></i>
        </button>
        <button
          type="button"
          @click.stop="$emit('delete', event.id)"
          class="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-500 hover:text-white transition-colors"
        >
          <i class="pi pi-trash text-sm"></i>
        </button>
      </div>
    </div>
    <div class="space-y-1.5 border-l-2 border-slate-700 pl-3 ml-1">
      <div class="text-[12px] font-black uppercase tracking-widest text-slate-500">
        {{ getEventTypeLabel(event.eventType) }} ({{ event.eventAreaType }})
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
          <div
            class="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-blue-400- shadow-[0_0_6px_rgba(145,118,11,0.8)]"
            :style="eventTimelineStyle(event)"
          ></div>
        </div>
      </div>
      <div v-else class="flex items-center gap-2 text-sm font-mono text-slate-400 italic group-hover:text-slate-300 transition-colors">
        <i class="pi pi-clock text-xs"></i>
        {{ event.startDateTime }} - {{ event.endDateTime }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import dayjs from "dayjs";

const props = defineProps<{
  event: any;
  isVisible: boolean;
  scenarioStartTime?: string;
  scenarioEndTime?: string;
}>();

const hasScenarioTimeline = computed(() => {
  const start = dayjs(props.scenarioStartTime);
  const end = dayjs(props.scenarioEndTime);
  return start.isValid() && end.isValid() && end.isAfter(start);
});

const formatDate = (date: string | undefined) =>
  date ? dayjs(date).format("MM/DD HH:mm") : "---";

function eventTimelineStyle(event: any) {
  const scenarioStart = dayjs(props.scenarioStartTime).valueOf();
  const scenarioEnd = dayjs(props.scenarioEndTime).valueOf();
  const eventStart = dayjs(event.startDateTime).valueOf();
  const eventEnd = dayjs(event.endDateTime).valueOf();

  if (!Number.isFinite(eventStart) || !Number.isFinite(eventEnd)) {
    return { display: "none" };
  }

  const scenarioDuration = scenarioEnd - scenarioStart;
  const visibleStart = Math.min(Math.max(eventStart, scenarioStart), scenarioEnd);
  const visibleEnd = Math.min(Math.max(eventEnd, visibleStart), scenarioEnd);
  const left = ((visibleStart - scenarioStart) / scenarioDuration) * 100;
  const width = ((visibleEnd - visibleStart) / scenarioDuration) * 100;

  return {
    left: `${left}%`,
    width: `${Math.max(width, 0.5)}%`,
    maxWidth: `${100 - left}%`,
    backgroundColor: event.fillColor,
  };
}

const categoryLabels: Record<string, string> = {
  nuclear_accident: "원전사고",
  flooding: "침수",
  traffic_accident: "교통사고",
  road_construction: "도로공사",
  large_event: "대형행사",
  new_infrastructure: "신규_인프라",
};

const getEventTypeLabel = (type: string) => {
  return categoryLabels[type] || type;
};

defineEmits<{
  (e: "click", event: any): void;
  (e: "edit", event: any): void;
  (e: "delete", id: string): void;
  (e: "toggle-visibility", id: string | number): void;
}>();
</script>
