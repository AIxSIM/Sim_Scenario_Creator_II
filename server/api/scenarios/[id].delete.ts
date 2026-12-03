import { rm } from "node:fs/promises";

export default defineEventHandler(async (event) => {
  const scenarioId = event.context.params?.id || "";
  try {
    const db = event.context.scenarioDB;
    const scenario = await db.getByScenarioId(scenarioId);

    if (!scenario) {
      throw createError({
        statusCode: 404,
        statusMessage: "Scenario not found",
      });
    }

    const result = await db.deleteScenario(scenarioId);
    const scenarioDirPath = getScenarioDir(scenarioId);

    await rm(scenarioDirPath, { recursive: true, force: true });

    return result;
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: `Failed to delete scenario - ${scenarioId}`,
      data: error instanceof Error ? error.message : String(error),
    });
  }
});
