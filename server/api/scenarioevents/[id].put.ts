export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const scenarioId = body.scenarioId;
  const eventId = event.context.params?.id || "";

  try {
    const db = event.context.scenarioEventDB;
    return await db.updateEvent(scenarioId, eventId, body);
  } catch (error) {
    logger.warn("Fail to update scenario event", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to update scenario event",
    });
  }
});
