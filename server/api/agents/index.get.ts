import { getRequiredQueryString } from "~/server/utils/request";

export default defineEventHandler(async (event) => {
  const scenarioId = getRequiredQueryString(event, "scenarioId");

  const agentDB = event.context.agentDB;

  return agentDB.getByScenarioId(scenarioId);
});
