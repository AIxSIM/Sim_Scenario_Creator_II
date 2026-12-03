export default defineEventHandler(async (event) => {
  const scenarioId = getQuery(event).projectId as string;
  const eventDB = event.context.eventAreaDB;
  try {
    return eventDB.getEventsByScenarioId(scenarioId);
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to fetch event areas",
      data: error instanceof Error ? error.message : String(error),
    });
  }
});
