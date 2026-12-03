export default defineEventHandler(async (event) => {
  try {
    const eventId = event.context.params?.id || "";
    logger.info(`update event area - ${eventId}`);
    return await event.context.eventAreaDB.deleteEvent(eventId);
  } catch (error) {
    logger.warn("fail to update event area", error as Error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to update event area",
      data: error instanceof Error ? error.message : String(error),
    });
  }
});
