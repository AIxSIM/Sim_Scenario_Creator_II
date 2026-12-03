// 시나리오 이벤트별 유턴 설정을 uturn.json 파일에서 읽어오는 API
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

  const filePath = getFilePaths(scenarioId, eventId).uturn;

  try {
    const data = await fs.readFile(filePath, "utf-8");
    return JSON.parse(data);
  } catch {
    return {
      scenarioId: "",
      eventId: "",
      selectedLinks: [],
      updatedAt: null,
    };
  }
});
