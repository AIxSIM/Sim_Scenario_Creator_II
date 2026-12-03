export default defineEventHandler(async (event) => {
  const scenarioId = event.context.params?.id || "";
  const body = await readBody(event);

  return event.context.scenarioDB.updateScenario(scenarioId, body);
});
