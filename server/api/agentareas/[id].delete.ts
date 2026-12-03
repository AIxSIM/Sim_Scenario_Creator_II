// 에이전트 영역을 파일 기반으로 삭제하는 API
import { promises as fs } from "node:fs";

import { getFilePaths } from "~/server/utils/filepath";

export default defineEventHandler(async (event) => {
  const id = event.context.params?.id || "";
  const body = await readBody(event);
  const { scenarioId, eventId } = body;

  if (!id || !scenarioId) {
    throw createError({
      statusCode: 400,
      statusMessage: "id and scenarioId are required",
    });
  }

  const filePaths = getFilePaths(scenarioId, eventId);

  try {
    const data = await fs.readFile(filePaths.agentareas, "utf-8");
    const areas: Record<string, any> = JSON.parse(data);

    if (areas[id]) {
      delete areas[id];
      await fs.writeFile(filePaths.agentareas, JSON.stringify(areas, null, 2));
      return { success: true, id };
    }

    return { success: false, message: `AgentArea[${id}] not found` };
  } catch (error) {
    console.error("Error deleting agentarea:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to delete agentarea - " + error,
    });
  }
});
