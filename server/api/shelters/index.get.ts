import { getRequiredQueryString } from "~/server/utils/request";

export default defineEventHandler(async (event) => {
  const scenarioId = getRequiredQueryString(event, "scenarioId");

  return event.context.shelterDB.getSheltersByScenarioId(scenarioId);
});
