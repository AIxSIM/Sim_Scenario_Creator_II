// 프로젝트별 일방통행 설정을 oneway.json 파일에서 읽어오는 API
import fs from "fs/promises";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const scenarioId = query.scenarioId as string;
  const eventId = query.eventId as string;

  if (!scenarioId || !eventId) {
    throw createError({
      statusCode: 400,
      statusMessage: "scenarioId and eventId is required",
    });
  }
  const filePaths = getFilePaths(scenarioId, eventId);
  const filePath = filePaths.oneway;

  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    return {
      scenarioId: "",
      eventId: "",
      selectedLinks: [],
      pairs: [],
      updatedAt: null,
    };
  }
});
