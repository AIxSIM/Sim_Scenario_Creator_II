import { defineStore } from "pinia";
import { ref } from "vue";

export interface Phase {
  state: string;
  offset: number;
  duration: number;
}

export const useSignalStore = defineStore("signal", () => {
  const selectedSignalNode = ref<any>(null);
  const selectedEdge = ref<any>(null);
  const currentConnections = ref<any[]>([]);
  const savedPhases = ref<Phase[]>([]);
  const signalEditingEnabled = ref(false);
  const activeTab = ref<string>("signal"); // "signal" | "edge"

  const selectedPhaseIndex = ref<number>(0);
  const highlightedConnectorIndex = ref<number | null>(null);

  const mapId = ref<string>("none");
  const projectId = ref<string>("none");
  const envId = ref<string>("none");

  function setContext(m: string, p: string) {
    mapId.value = m || "none";
    projectId.value = p || "none";
    // envId.value = e || "none";
  }

  function setSelectedSignalNode(node: any) {
    currentConnections.value = [];
    savedPhases.value = [];
    signalEditingEnabled.value = false;
    selectedPhaseIndex.value = 0;
    selectedSignalNode.value = node;
    if (node) {
      activeTab.value = "signal";
    } else if (selectedEdge.value) {
      activeTab.value = "edge";
    }
  }

  function setSelectedEdge(edge: any) {
    selectedEdge.value = edge;
    if (edge) {
      activeTab.value = "edge";
    } else if (selectedSignalNode.value) {
      activeTab.value = "signal";
    }
  }

  function setActiveTab(tab: string) {
    activeTab.value = tab;
  }

  function setSelectedPhaseIndex(index: number) {
    selectedPhaseIndex.value = index;
  }

  function setCurrentConnections(connections: any[]) {
    currentConnections.value = connections;
  }

  function setSavedPhases(phases: Phase[]) {
    savedPhases.value = phases;
  }

  return {
    selectedSignalNode,
    selectedEdge,
    activeTab,
    currentConnections,
    savedPhases,
    signalEditingEnabled,
    selectedPhaseIndex,
    highlightedConnectorIndex,
    mapId,
    projectId,
    envId,
    setContext,
    setSelectedSignalNode,
    setSelectedEdge,
    setActiveTab,
    setSelectedPhaseIndex,
    setCurrentConnections,
    setSavedPhases,
  };
});
