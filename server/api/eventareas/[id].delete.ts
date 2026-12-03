import { EventAreaDB } from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  const eventId = event.context.params?.id || "";
  try {
    return event.context.eventAreaDB.deleteEvent(eventId);
  } catch (error) {
    logger.warn(`fail to delete event area - ${eventId}`);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to delete event area",
      data: error instanceof Error ? error.message : String(error),
    });
  }
});
