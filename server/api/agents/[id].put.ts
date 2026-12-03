import { AgentDB } from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  const id = event.context.params?.id || "";
  const body = await readBody(event);

  return AgentDB.getInstance().updateAgent(id, body);
});
