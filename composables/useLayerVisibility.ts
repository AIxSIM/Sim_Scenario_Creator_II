import { ref, watch } from "vue";

export const useLayerVisibility = (getMap: () => any) => {
  const visibleTileLayer = ref(true);
  const visibleEdges2 = ref(true);
  const visibleShelters = ref(true);
  const visibleEvents = ref(true);
  const visibleAgents = ref(true);
  const visibleAgentStartAreas = ref(true);
  const visibleDong = ref(false); // 행정동 레이어용

  // Watchers to sync state with map layers
  watch(visibleTileLayer, (val) => {
    const l = getMap()?.getBaseLayer();
    val ? l?.show() : l?.hide();
  });

  watch(visibleEdges2, (val) => {
    const layer1 = getMap()?.getLayer("edges");
    const layer2 = getMap()?.getLayer("nodes");
    val ? layer1?.show() : layer1?.hide();
    val ? layer2?.show() : layer2?.hide();
  });

  watch(visibleShelters, (val) => {
    const l = getMap()?.getLayer("shelters");
    val ? l?.show() : l?.hide();
  });

  watch(visibleEvents, (val) => {
    const l = getMap()?.getLayer("eventArea");
    val ? l?.show() : l?.hide();
  });

  watch(visibleAgents, (val) => {
    const l = getMap()?.getLayer("agents");
    val ? l?.show() : l?.hide();
  });

  watch(visibleAgentStartAreas, (val) => {
    const l = getMap()?.getLayer("agentAreas");
    val ? l?.show() : l?.hide();
  });

  watch(visibleDong, (val) => {
    const l = getMap()?.getLayer("dong");
    val ? l?.show() : l?.hide();
  });

  return {
    visibleTileLayer,
    visibleEdges2,
    visibleShelters,
    visibleEvents,
    visibleAgents,
    visibleAgentStartAreas,
    visibleDong, // 행정동
  };
};
