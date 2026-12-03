export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  throw createError({
    statusCode: 501,
    statusMessage: "Not Implemented",
  });
});
