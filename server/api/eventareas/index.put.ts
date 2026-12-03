import { EventAreaDB } from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const eventDB = EventAreaDB.getInstance();
    if (Number.isFinite(body.radius)) {
      body.radius = Math.round((body.radius + Number.EPSILON) * 100) / 100;
    }
    return eventDB.updateEvent(body.id, body);
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to update project",
      data: error instanceof Error ? error.message : String(error),
    });
  }
});
