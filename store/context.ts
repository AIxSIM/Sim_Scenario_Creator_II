// 시나리오/이벤트 컨텍스트를 관리하는 Pinia Store
import { defineStore } from "pinia";
import { ref, computed } from "vue";

export const useContextStore = defineStore("context", () => {
  const scenario = ref<any | null>(null);

  const scenarioId = ref<string | null>(null);
  const eventId = ref<string | null>(null);

  const hasScenario = computed(() => scenarioId.value !== null);
  const hasEvent = computed(() => eventId.value !== null);

  function setScenario(s: any) {
    scenario.value = s;
    scenarioId.value = s.id;
  }
  function setScenarioId(id: string) {
    scenarioId.value = id;
  }

  function setEventId(id: string) {
    eventId.value = id;
  }

  function clearScenarioId() {
    scenarioId.value = null;
  }

  function clearEventId() {
    eventId.value = null;
  }

  function clearAll() {
    scenarioId.value = null;
    eventId.value = null;
  }

  return {
    scenario,
    scenarioId,
    eventId,
    hasScenario,
    hasEvent,
    setScenario,
    setScenarioId,
    setEventId,
    clearScenarioId,
    clearEventId,
    clearAll,
  };
});
