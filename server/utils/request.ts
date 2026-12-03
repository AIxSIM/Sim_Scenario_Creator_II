import { H3Event, getQuery, createError } from "h3";

export function getRequiredQueryString(event: H3Event, key: string): string {
  const value = getQuery(event)[key];

  if (typeof value !== "string" || !value.trim()) {
    throw createError({
      statusCode: 400,
      statusMessage: `${key} is required`,
    });
  }

  return value;
}
