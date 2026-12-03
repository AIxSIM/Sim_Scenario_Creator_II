export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  if (
    typeof body !== "object" ||
    body === null ||
    typeof body.id !== "string" ||
    typeof body.name !== "string"
  ) {
    throw createError({
      statusCode: 400,
      statusMessage: "Invalid request body",
    });
  }
  return event.context.shelterDB.updateShelter(body.id, body);
});
