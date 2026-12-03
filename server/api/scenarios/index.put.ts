export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  return await event.context.scenarioDB.updateScenario(body.id, body);
});
