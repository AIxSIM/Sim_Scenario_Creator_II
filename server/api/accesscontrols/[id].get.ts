// 프로젝트별 일방통행 설정을 oneway.json 파일에서 읽어오는 API
import fs from "fs/promises";
import { getRequiredQueryString } from "~/server/utils/request";

export default defineEventHandler(async (event) => {
  const scenarioId = getRequiredQueryString(event, "scenarioId");
  const eventId = getRequiredQueryString(event, "eventId");
  const filePaths = getFilePaths(scenarioId, eventId);
  const filePath = filePaths.accessControls;

  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    return {
      scenarioId: "",
      eventId: "",
      data: {
        inboundEdges: [],
        outboundEdges: [],
        insideEdges: [],
      },
      updatedAt: null,
    };
  }
});
