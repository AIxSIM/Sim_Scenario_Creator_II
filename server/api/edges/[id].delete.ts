import fs from "fs/promises";
import path from "path";
import { getFilePaths } from "~/server/utils/filepath";

export default defineEventHandler(async (event) => {
  // const query = getQuery(event);
  // const projectId = (query.projectId as string) || "none";

  const edgeId = event.context.params?.id;

  const body = await readBody(event);
  const { scenarioId, eventId } = body;

  if (!scenarioId) {
    return {
      success: false,
      message: "scenarioId is required.",
    };
  }

  if (!edgeId) {
    throw createError({
      statusCode: 400,
      statusMessage: "edgeId is required.",
    });
  }

  const filePaths = getFilePaths(scenarioId, eventId);

  try {
    const data = await fs.readFile(filePaths.edges, "utf-8");
    const edges = JSON.parse(data);

    if (edges[edgeId]) {
      delete edges[edgeId];
      await fs.writeFile(
        filePaths.edges,
        JSON.stringify(edges, null, 2),
        "utf-8",
      );
      return { success: true, edgeId };
    } else {
      return { success: false, message: "Edge not found in saved data." };
    }
  } catch (err) {
    logger.warn("delete edge error", err);
    throw createError({
      statusCode: 500,
      statusMessage: "Internal Server Error",
    });
  }
});
