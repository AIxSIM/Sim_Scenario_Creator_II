import {
  CreateAgentStartAreaInput,
  AgentStartAreaDB,
} from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  try {
    const db = AgentStartAreaDB.getInstance();
    logger.info("create agent area");
    return await db.createAgentStartArea(body as CreateAgentStartAreaInput);
  } catch (error) {
    console.log(error as Error);
    return sendError(
      event,
      createError({
        statusCode: 500,
        statusMessage: "Failed to create agent start area",
        data: error instanceof Error ? error.message : String(error),
      }),
    );
  }
});
