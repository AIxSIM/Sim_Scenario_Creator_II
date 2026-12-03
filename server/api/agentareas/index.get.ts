// 에이전트 영역(출발/도착) 목록을 파일 기반으로 조회하는 API
import { promises as fs } from "node:fs";
import { getRequiredQueryString } from "~/server/utils/request";
import { getFilePaths } from "~/server/utils/filepath";

export default defineEventHandler(async (event) => {
  const scenarioId = getRequiredQueryString(event, "scenarioId");
  const eventId = getRequiredQueryString(event, "eventId");

  if (!scenarioId) {
    throw createError({
      statusCode: 400,
      statusMessage: "scenarioId is required",
    });
  }

  const filePaths = getFilePaths(scenarioId, eventId);

  try {
    const data = await fs.readFile(filePaths.agentareas, "utf-8");
    const areas = JSON.parse(data);
    return Array.isArray(areas) ? areas : Object.values(areas);
  } catch (error: any) {
    if (error.code === "ENOENT") {
      return [];
    }
    console.error("Error reading agentareas file:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to read agentareas file",
    });
  }
});
