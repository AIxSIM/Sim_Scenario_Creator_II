import { AgentStartAreaDB } from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const db = AgentStartAreaDB.getInstance();
    
    if (body.radius) {
      body.radius = Math.floor(body.radius);
    }

    return await db.updateAgentStartArea(body.id, body);
  } catch (error) {
    return sendError(
      event,
      createError({
        statusCode: 500,
        statusMessage: "Failed to update agent start area",
        data: error instanceof Error ? error.message : String(error),
      }),
    );
  }
});
