import { rm } from "node:fs/promises";

import { getBaseDir } from "~/server/utils/filepath";

export default defineEventHandler(async (event) => {
  const eventId = event.context.params?.id || "";
  const body = await readBody(event);
  const scenarioId = body.scenarioId;

  try {
    const scenarioEventDB = event.context.scenarioEventDB;
    await scenarioEventDB.deleteScenarioEvent(scenarioId, eventId);

    const dirPath = getBaseDir(scenarioId, eventId);
    await rm(dirPath, { recursive: true, force: true });

    return {};
  } catch (error) {
    logger.warn("Failed to delete scenario event", error);

    throw createError({
      statusCode: 500,
      statusMessage: `Failed to delete scenario event - ${eventId}`,
    });
  }
});
