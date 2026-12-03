import { useSignalStore } from "~/store/signal";
import { useToast } from "primevue/usetoast";
import { useContextStore } from "~/store/context";

interface EdgePersistenceActions {
  updateEdgeProperty: (id: string, payload: any) => void;
  removeUpdatedFlag: (type: "edge" | "node", id: string) => void;
}

const config = useRuntimeConfig();
const API_EDGES_BASE_URL = config.public.API_EDGES_BASE_URL;
const API_SIGNALS_BASE_URL = config.public.API_SIGNALS_BASE_URL;
const API_CONNECTIONS_BASE_URL = config.public.API_CONNECTIONS_BASE_URL;

export const usePersistence = (
  getCurrentConnections: () => any[],
  edgeActions: EdgePersistenceActions,
) => {
  const signalStore = useSignalStore();
  const contextStore = useContextStore();
  const { scenarioId: currentScenarioId, eventId: currentEventId } =
    storeToRefs(contextStore);

  const toast = useToast();

  const { updateEdgeProperty, removeUpdatedFlag } = edgeActions;

  const handleEdgeSave = async (payload: any) => {
    try {
      const { mapId, projectId, envId } = signalStore;

      // Save updated edge properties as GeoJSON Feature
      const { _original, geometry, ...cleanProperties } = payload;
      await $fetch(`${API_EDGES_BASE_URL}/${payload.LINK_ID}`, {
        method: "POST",
        body: {
          mapId,
          projectId,
          envId,
          scenarioId: currentScenarioId.value,
          eventId: currentEventId.value,
          edge: {
            type: "Feature",
            properties: cleanProperties,
            geometry,
          },
        },
      });

      toast.add({
        severity: "success",
        summary: "저장 성공",
        detail: `도로 ${payload.LINK_ID}의 속성이 저장되었습니다.`,
        group: "bl",
        life: 3000,
      });

      updateEdgeProperty(payload.LINK_ID, payload);
    } catch (err) {
      console.error("Failed to save edge:", err);
      toast.add({
        severity: "error",
        summary: "저장 실패",
        detail: "도로 정보 저장 중 오류가 발생했습니다.",
        life: 3000,
      });
    }
  };

  const handleEdgeDelete = async (id: string, closeEdgeEditor: () => void) => {
    try {
      const { projectId } = signalStore;
      await $fetch(`${API_EDGES_BASE_URL}/${id}`, {
        method: "DELETE",
        query: { projectId },
        body: {
          scenarioId: currentScenarioId.value,
          eventId: currentEventId.value,
        },
      });

      toast.add({
        severity: "info",
        summary: "초기화 완료",
        detail: "도로의 수정된 속성 정보가 삭제되었습니다.",
        group: "br",
        life: 3000,
      });

      removeUpdatedFlag("edge", id);
      if (closeEdgeEditor) {
        closeEdgeEditor();
      }
    } catch (err) {
      console.error("Failed to delete edge data:", err);
      toast.add({
        severity: "error",
        summary: "삭제 실패",
        detail: "데이터 삭제 중 오류가 발생했습니다.",
        group: "br",
        life: 3000,
      });
    }
  };

  const handleSignalDelete = async (
    nodeId: string,
    closeSignalEditor: () => void,
  ) => {
    try {
      const { projectId } = signalStore;
      await $fetch(`${API_SIGNALS_BASE_URL}/${nodeId}`, {
        method: "DELETE",
        query: { projectId },
        body: {
          scenarioId: currentScenarioId.value,
          eventId: currentEventId.value,
        },
      });

      toast.add({
        severity: "info",
        summary: "삭제 완료",
        detail: "노드의 신호 및 연결 정보가 삭제되었습니다.",
        group: "br",
        life: 3000,
      });

      removeUpdatedFlag("node", nodeId);
      closeSignalEditor();
      return true;
    } catch (err) {
      console.error("Failed to delete signal data:", err);
      toast.add({
        severity: "error",
        summary: "삭제 실패",
        detail: "데이터 삭제 중 오류가 발생했습니다.",
        group: "br",
        life: 3000,
      });
      return false;
    }
  };

  const handleSignalSave = async (payload: any) => {
    console.log("current event id:", currentEventId.value);
    console.log(payload);
    try {
      const { mapId, projectId, envId } = signalStore;

      // Save signal phases
      if (payload.signalEnabled)
        await $fetch(`${API_SIGNALS_BASE_URL}/${payload.nodeId}`, {
          method: "POST",
          body: {
            scenarioId: currentScenarioId.value,
            eventId: currentEventId.value,
            nodeId: payload.nodeId,
            nodeName: payload.nodeName,
            phases: payload.phases,
          },
        });

      // Get current connections from UI
      const currentConnectionsFromUI = getCurrentConnections();

      // Save connections
      if (currentConnectionsFromUI) {
        await $fetch(`${API_CONNECTIONS_BASE_URL}`, {
          method: "POST",
          body: {
            mapId,
            projectId,
            envId,
            scenarioId: currentScenarioId.value,
            eventId: currentEventId.value,
            nodeId: payload.nodeId,
            isTL: payload.isTL,
            connections: payload.signalEnabled
              ? currentConnectionsFromUI.map(
                  (connection: any, linkIndex: number) => ({
                    ...connection,
                    tl: payload.nodeId,
                    linkIndex,
                  }),
                )
              : currentConnectionsFromUI,
          },
        });
      }
      console.log("저장완료");
      toast.add({
        severity: "success",
        summary: "저장 성공",
        detail: `교차로 ${payload.nodeId}의 정보가 저장되었습니다.`,
        group: "br",
        life: 3000,
      });

      signalStore.setSavedPhases(payload.phases);
    } catch (err) {
      console.error("Failed to save signal:", err);
      toast.add({
        severity: "error",
        summary: "저장 실패",
        detail: "신호 체계 저장 중 오류가 발생했습니다.",
        group: "br",
        life: 3000,
      });
    }
  };

  return {
    handleEdgeSave,
    handleEdgeDelete,
    handleSignalSave,
    handleSignalDelete,
  };
};
