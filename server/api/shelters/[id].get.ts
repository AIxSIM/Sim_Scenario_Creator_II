export default defineEventHandler(async (event) => {
  const id = event.context.params?.id;
  if (!id) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request: Missing shelter ID",
    });
  }
  return event.context.shelterDB.getShelterById(id);
});
