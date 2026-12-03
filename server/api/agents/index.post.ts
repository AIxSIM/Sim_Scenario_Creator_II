import { CreateAgentInput } from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  return event.context.agentDB.createAgent(body as CreateAgentInput);
});
