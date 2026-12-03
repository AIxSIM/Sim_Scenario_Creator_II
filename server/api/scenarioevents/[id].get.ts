export default defineEventHandler(async (event) => {
  const scenarioId = event.context.params?.id || "";
  const db = event.context.scenarioEventDB;
  return db.getByScenarioId(scenarioId);
});
