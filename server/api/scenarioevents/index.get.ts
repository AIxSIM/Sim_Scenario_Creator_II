export default defineEventHandler(async (event) => {
  throw createError({
    statusCode: 405,
    statusMessage: "Method Not Allowed",
  });
});
