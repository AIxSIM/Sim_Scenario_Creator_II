import { CreateEventInput } from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  logger.info("create event area");
  const body = await readBody(event);
  if (Number.isFinite(body.radius)) {
    body.radius = Math.round((body.radius + Number.EPSILON) * 100) / 100;
  }
  try {
    const eventDB = event.context.eventAreaDB;
    return await eventDB.createEvent(body as CreateEventInput);
  } catch (error) {
    logger.warn("fail to create event area", error as Error);

    throw createError({
      statusCode: 500,
      statusMessage: "Failed to create event area",
      data: error instanceof Error ? error.message : String(error),
    });
  }
});
