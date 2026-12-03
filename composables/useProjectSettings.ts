import { ref, computed } from "vue";
import { useToast } from "primevue/usetoast";

import { useContextStore } from "~/store/context";

const config = useRuntimeConfig();

const SCENARIO_EVENT_BASE_URL = config.public.SCENARIO_BASE_URL;

export const useProjectSettings = () => {
  const contextStore = useContextStore();
  const toast = useToast();

  const currentScenario = ref<any>({});
  const isReady = ref(false);
  const showTimeModal = ref(false);

  const timeSettings = ref({
    startTime: "",
    endTime: "",
    description: "",
  });

  const regions = computed(() => currentScenario.value.regions || []);

  const loadScenarioInfo = async () => {
    console.log("load scenario info");
    try {
      const scenario: any = await $fetch(
        `${SCENARIO_EVENT_BASE_URL}/${contextStore.scenario?.id}`,
      );

      currentScenario.value = scenario;
      // projectStore.setCurrentProject(scenario);
      contextStore.setScenario(scenario);
      if (scenario.regions && scenario.regions.length > 0) {
        isReady.value = true;
      }
      return scenario;
    } catch (error) {
      console.error("Failed to load project:", error);
      throw error;
    }
  };

  const openTimeModal = () => {
    const formatForInput = (dateString: string) => {
      if (!dateString) return "";
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = (date.getMonth() + 1).toString().padStart(2, "0");
      const day = date.getDate().toString().padStart(2, "0");
      const hours = date.getHours().toString().padStart(2, "0");
      const minutes = date.getMinutes().toString().padStart(2, "0");
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    console.log("current scenario:", currentScenario.value);

    // Ensure we have the latest project data before populating settings
    timeSettings.value.startTime = formatForInput(
      currentScenario.value.startTime,
    );
    timeSettings.value.endTime = formatForInput(currentScenario.value.endTime);
    timeSettings.value.description = currentScenario.value.description || "";
    showTimeModal.value = true;
  };

  const closeTimeModal = () => {
    showTimeModal.value = false;
  };

  // const saveTimeSettings = async () => {
  //   if (!contextStore.scenarioId) return;

  //   try {
  //     await $fetch(`${SCENARIO_EVENT_BASE_URL}/${contextStore.scenarioId}`, {
  //       method: "PUT",
  //       body: {
  //         description: timeSettings.value.description,
  //         startTime: timeSettings.value.startTime,
  //         endTime: timeSettings.value.endTime,
  //       },
  //     });

  //     toast.add({
  //       severity: "success",
  //       summary: "Success",
  //       detail: "시간 설정이 저장되었습니다.",
  //       life: 3000,
  //       group: "br",
  //     });

  //     await loadScenarioInfo();
  //     closeTimeModal();
  //   } catch (error) {
  //     toast.add({
  //       severity: "error",
  //       summary: "Error",
  //       detail: "시간 설정 저장에 실패했습니다.",
  //       life: 3000,
  //       group: "br",
  //     });
  //     console.error("Failed to save time settings:", error);
  //   }
  // };

  const updateRegion = async (
    features: any[],
    initCallback: () => Promise<void>,
    initDong: (map: any, sigunguCds: string[]) => void,
    getMap: () => any,
  ) => {
    // 1초 지연 후 업데이트 (기존 로직 유지)
    setTimeout(async () => {
      await loadScenarioInfo();
      await initCallback();
      isReady.value = true;

      const sigunguCds = features.map((x: any) => x.properties.SIGUNGU_CD);
      const map = getMap();
      if (map) {
        initDong(map, sigunguCds);
      }
    }, 1000);
  };

  return {
    currentScenario,
    isReady,
    regions,
    showTimeModal,
    timeSettings,
    loadScenarioInfo,
    openTimeModal,
    closeTimeModal,
    // saveTimeSettings,
    updateRegion,
  };
};
