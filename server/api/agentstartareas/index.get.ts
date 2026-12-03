import { getRequiredQueryString } from "~/server/utils/request";

export default defineEventHandler(async (event) => {
  const scenarioId = getRequiredQueryString(event, "scenarioId");

  if (!scenarioId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Scenario ID is required",
    });
  }

  const agentAreaDB = event.context.agentAreaDB;
  return agentAreaDB.getAgentStartAreasByScenarioId(scenarioId);
});
