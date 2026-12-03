// 지도 엣지의 접근제어 차단 상태 조회, 저장, 갱신을 담당하는 composable
import { ref, type Ref } from "vue";

type UseEdgeAccessControlOptions = {
  currentScenarioId: Ref<string | null | undefined>;
  currentEventId: Ref<string | null | undefined>;
  edgeLayer: Ref<any>;
  applyEdgeVisualState: (edge: any) => void;
  updateBlockedEdges: (blockedEdgeIds?: string[]) => void;
  refreshOnewayEdges: (eventId?: string) => Promise<any>;
  refreshUturnEdges: (eventId?: string) => Promise<any>;
};

const API_ACCESS_CONTROL_BASE = "/api/accesscontrols";

export const useEdgeAccessControl = ({
  currentScenarioId,
  currentEventId,
  edgeLayer,
  applyEdgeVisualState,
  updateBlockedEdges,
  refreshOnewayEdges,
  refreshUturnEdges,
}: UseEdgeAccessControlOptions) => {
  const blockedEdgeIds = ref<string[]>([]);

  async function putAccessControlList(data: any) {
    return $fetch<any>(`${API_ACCESS_CONTROL_BASE}/scenario_01`, {
      method: "PUT",
      body: {
        scenarioId: currentScenarioId.value,
        eventId: currentEventId.value,
        areaId: "",
        data,
      },
    });
  }

  async function getBlockedEdgeIds(): Promise<string[]> {
    if (!currentEventId.value) {
      return [];
    }
    try {
      const result = await $fetch<any>(
        `${API_ACCESS_CONTROL_BASE}/scenario_01`,
        {
          method: "GET",
          query: {
            scenarioId: currentScenarioId.value,
            eventId: currentEventId.value,
          },
        },
      );

      if (result.data?.inboundEdges) {
        const inboundEdges = result.data.inboundEdges || [];
        blockedEdgeIds.value = inboundEdges;
        return inboundEdges;
      } else {
        blockedEdgeIds.value = [];
        return [];
      }
    } catch (err) {
      return [];
    }
  }

  async function refreshEdgeStates(eventId: string = "event-01") {
    const list = await getBlockedEdgeIds();
    updateBlockedEdges(list);
    const onewaySettings = await refreshOnewayEdges(eventId);
    await refreshUturnEdges(eventId);
    return onewaySettings;
  }

  async function toggleBlockedEdge(edge: any, linkId: string) {
    const props = edge.getProperties();
    const nextIsBlocked = !props.IS_BLOCKED;
    const reverseEdge = edgeLayer.value
      ?.getGeometries()
      .find((geo: any) => {
        const reverseProps = geo.getProperties();
        return (
          reverseProps?.F_NODE === props.T_NODE &&
          reverseProps?.T_NODE === props.F_NODE
        );
      });

    edge.setProperties({
      ...props,
      IS_BLOCKED: nextIsBlocked,
    });
    applyEdgeVisualState(edge);

    await putAccessControlList({
      type: nextIsBlocked ? "add" : "remove",
      inboundLinkId: linkId,
      outboundLinkId: reverseEdge?.getProperties()?.LINK_ID,
    });
  }

  return {
    blockedEdgeIds,
    getBlockedEdgeIds,
    refreshEdgeStates,
    toggleBlockedEdge,
  };
};
