import { AgentDB } from "~/server/services/lowdb";

export default defineEventHandler(async (event) => {
  const agentId = getQuery(event).agentId as string;

  return AgentDB.getInstance().deleteAgent(agentId);
});
