// 에이전트 영역(출발/도착)을 파일 기반으로 저장/수정하는 API
import { promises as fs } from "node:fs";

import { getFilePaths, getBaseDir } from "~/server/utils/filepath";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  const { scenarioId, eventId, id } = body;

  if (!scenarioId) {
    throw createError({
      statusCode: 400,
      statusMessage: "scenarioId and area.id are required",
    });
  }

  const projectBasePath = getBaseDir(scenarioId, eventId);
  const filePaths = getFilePaths(scenarioId, eventId);

  try {
    await fs.mkdir(projectBasePath, { recursive: true });

    let areas: Record<string, any> = {};
    try {
      const data = await fs.readFile(filePaths.agentareas, "utf-8");
      areas = JSON.parse(data);
    } catch {
      // 파일이 없으면 빈 객체로 시작
    }

    areas[id] = {
      ...body,
    };

    await fs.writeFile(filePaths.agentareas, JSON.stringify(areas, null, 2));

    return { success: true, id: id };
  } catch (error) {
    console.error("Error saving agentarea:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to save agentarea",
    });
  }
});
