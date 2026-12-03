import { AgentStartAreaDB } from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  try {
    const id = event.context.params?.id || "";

    const db = AgentStartAreaDB.getInstance();
    const result = await db.deleteAgentStartArea(id);
    return result;
  } catch (error) {
    console.log(error as Error);
    return sendError(
      event,
      createError({
        statusCode: 500,
        statusMessage: "Failed to delete agent start area",
        data: error instanceof Error ? error.message : String(error),
      }),
    );
  }
});
