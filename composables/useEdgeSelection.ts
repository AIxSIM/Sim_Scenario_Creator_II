// 지도 엣지의 선택 상태, 상세 팝업 위치, 편집과 삭제를 담당하는 composable
import * as maptalks from "maptalks";
import { readonly, ref, type Ref } from "vue";

type UseEdgeSelectionOptions = {
  map: Ref<maptalks.Map | undefined>;
  edgeLayer: Ref<any>;
  currentScenarioId: Ref<string | null | undefined>;
  currentEventId: Ref<string | null | undefined>;
  isAddingLink: Ref<boolean>;
  signalStore: any;
  toast: any;
  safeDisposeGeometry: (geometry: any) => void;
  showEdgeLaneDebug: (edge: any) => void;
  setCurrentDebugEdge: (edge: any) => void;
};

export const useEdgeSelection = ({
  map,
  edgeLayer,
  currentScenarioId,
  currentEventId,
  isAddingLink,
  signalStore,
  toast,
  safeDisposeGeometry,
  showEdgeLaneDebug,
  setCurrentDebugEdge,
}: UseEdgeSelectionOptions) => {
  const selectedEdge = ref<any>(null);
  const selectedEdgePosition = ref<{ x: number; y: number } | null>(null);

  function selectEdge(edge: any, domEvent: MouseEvent) {
    selectedEdge.value = edge;
    selectedEdgePosition.value = {
      x: domEvent.clientX,
      y: domEvent.clientY,
    };
  }

  function editSelectedEdge() {
    if (!selectedEdge.value) {
      return;
    }
    const edge = selectedEdge.value;
    closeSelectedEdge();
    editEdgeLinkProperties(edge);
  }

  function closeSelectedEdge() {
    selectedEdge.value = null;
    selectedEdgePosition.value = null;
  }

  async function deleteSelectedEdge() {
    if (!currentEventId.value) {
      toast.add({
        severity: "warn",
        summary: "알림",
        detail: "Event 선택하세요",
        life: 3000,
        group: "br",
      });
      return;
    }

    if (selectedEdge.value && confirm("링크를 삭제하시겠습니까?")) {
      const edge = selectedEdge.value;
      closeSelectedEdge();
      await deleteLink(edge);
    }
  }

  function editEdgeLinkProperties(edge: any) {
    if (!currentEventId.value) {
      toast.add({
        severity: "warn",
        summary: "알림",
        detail: "Event 선택하세요",
        life: 3000,
        group: "br",
      });
      return;
    }

    const target = edge;
    const props = target.getProperties();
    const geometry = target.toGeoJSON().geometry;
    if (!isAddingLink.value) {
      if (map.value) {
        edgeLayer.value?.hide();
        map.value.animateTo(
          {
            center: target.getCenter(),
            zoom: 19,
          },
          {},
          async function (frame: any) {
            if (frame.state.playState === "finished") {
              edgeLayer.value?.show();
              console.log("Edge selected for editor:", props.LINK_ID);
              signalStore.setSelectedEdge({ ...props, geometry });
              setCurrentDebugEdge(edge);
              showEdgeLaneDebug(edge);
            }
          },
        );
      }
    }
  }

  async function deleteLink(edge: maptalks.LineString) {
    const props = edge.getProperties();
    if (!props) return;
    const linkId = props.LINK_ID;

    if (props.newLink) {
      if (currentScenarioId.value) {
        try {
          await $fetch(`/api/edges/${linkId}`, {
            method: "DELETE",
            query: { projectId: currentScenarioId.value },
            body: {
              scenarioId: currentScenarioId.value,
              eventId: currentEventId.value,
            },
          });
          console.log(`Link ${linkId} deleted from project file.`);
        } catch (err) {
          console.error("Failed to delete link from project file:", err);
        }
      }
    }

    setTimeout(() => {
      if (edgeLayer.value) {
        edgeLayer.value
          .filter((g: any) => g.properties.LINK_ID === linkId)
          .forEach((g: any) => safeDisposeGeometry(g));
      }
      console.log(`Link ${linkId} removed from map.`);
    }, 5);
  }

  return {
    selectedEdge: readonly(selectedEdge),
    selectedEdgePosition: readonly(selectedEdgePosition),
    selectEdge,
    editSelectedEdge,
    closeSelectedEdge,
    deleteSelectedEdge,
    editEdgeLinkProperties,
    deleteLink,
  };
};
