import { mkdir } from "node:fs/promises";

import { ScenarioEvent } from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const db = event.context.scenarioEventDB;
    const scenarioEvent = await db.createScenarioEvent(body as ScenarioEvent);

    const { scenarioId, id: eventId } = scenarioEvent;

    const eventDirPath = getBaseDir(scenarioId, eventId);

    await mkdir(eventDirPath, { recursive: true });

    return scenarioEvent;
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to create project",
      data: error instanceof Error ? error.message : String(error),
    });
  }
});
