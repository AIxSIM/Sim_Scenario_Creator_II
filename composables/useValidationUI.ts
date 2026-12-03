import { usePathValidation } from "~/composables/usePathValidation";
import { useToast } from "primevue/usetoast";

export const useValidationUI = (
  getMap: () => any,
  projectId: string = "",
  isLoading: any,
  loadingMessage: any,
) => {
  const toast = useToast();
  const pathValidation = usePathValidation();

  const handleValidationNodeClick = (nodeGeo: any) => {
    if (!pathValidation.startNodeGeo.value) {
      pathValidation.setStartNode(nodeGeo);
    } else if (!pathValidation.endNodeGeo.value) {
      pathValidation.setEndNode(nodeGeo);
    } else {
      pathValidation.setStartNode(nodeGeo);
      pathValidation.setEndNode(null);
    }
    const currentMap = getMap();
    if (currentMap) pathValidation.highlightSelectedNodes(currentMap);
  };

  const executePathValidation = async () => {
    const currentMap = getMap();
    if (
      !currentMap ||
      !pathValidation.startNodeGeo.value ||
      !pathValidation.endNodeGeo.value
    )
      return;

    pathValidation.isSearching.value = true;
    loadingMessage.value = "연결성 검증 중...";
    isLoading.value = true;

    try {
      const edgeGeos = currentMap.getLayer("edges")?.getGeometries() || [];
      const nodeGeos = currentMap.getLayer("nodes")?.getGeometries() || [];

      const result = await pathValidation.runValidation(
        currentMap,
        edgeGeos,
        nodeGeos,
        projectId,
      );

      if (!result.found) {
        toast.add({
          severity: "warn",
          summary: "경로 없음",
          detail: "선택한 두 노드 사이에 경로가 존재하지 않습니다.",
          life: 4000,
          group: "br",
        });
      } else {
        const brokenCount = result.brokenNodeIds.length;
        if (brokenCount === 0) {
          toast.add({
            severity: "success",
            summary: "연결성 확인 완료",
            detail: `경로가 완전히 연결되어 있습니다. (${result.pathNodeIds.length}개 노드)`,
            life: 4000,
            group: "br",
          });
        } else {
          toast.add({
            severity: "error",
            summary: "연결 불가 교차로 발견",
            detail: `${brokenCount}개 교차로에 커넥션이 없습니다.`,
            life: 5000,
            group: "br",
          });
        }
      }
    } catch (err: any) {
      console.error(err);
      toast.add({
        severity: "error",
        summary: "검증 오류",
        detail: err.message || "검증 중 오류가 발생했습니다.",
        life: 4000,
        group: "br",
      });
    } finally {
      pathValidation.isSearching.value = false;
      isLoading.value = false;
      loadingMessage.value = "";
    }
  };

  return {
    ...pathValidation,
    handleValidationNodeClick,
    executePathValidation,
  };
};
