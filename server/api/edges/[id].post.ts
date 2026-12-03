import fs from "fs/promises";
import path from "path";
import { getFilePaths } from "~/server/utils/filepath";

async function ensureDirectoryExists(projectId: string) {
  const filePaths = getFilePaths(projectId);

  const { edges: edgePath } = filePaths;

  // Ensure directory exists
  try {
    await fs.access(edgePath);
  } catch {
    await fs.mkdir(edgePath, { recursive: true });
  }
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { scenarioId, eventId, mapId, edge } = body;
  const edgeId = event.context.params?.id;

  if (!scenarioId) {
    return {
      success: false,
      message: "Project ID is required for saving edges.",
    };
  }

  if (!edgeId) {
    return {
      success: false,
      message: "Edge ID (LINK_ID) is required.",
    };
  }

  logger.info("Add New Link", {
    scenarioId,
    eventId,
  });

  const dirPaths = getFilePaths(scenarioId, eventId);
  const filePath = dirPaths.edges;

  // Ensure directory exists
  // try {
  //   await fs.access(filePaths.edges);
  // } catch {
  //   await fs.mkdir(filePaths.edges, { recursive: true });
  // }

  // await ensureDirectoryExists(scenarioId);

  // Load existing edges
  let edges: Record<string, any> = {};
  try {
    const data = await fs.readFile(filePath, "utf-8");
    edges = JSON.parse(data);
  } catch (err) {
    // File might not exist yet, which is fine
  }

  logger.info("update edge for", edgeId);

  // Update or create entry for this specific edge
  edges[edgeId] = {
    ...edge,
    mapId,
    projectId: scenarioId,
    // envId: eventId || "none",
    eventId: eventId,
    scenarioId: scenarioId,
    updatedAt: new Date().toISOString(),
  };

  // Save back to file
  await fs.writeFile(filePath, JSON.stringify(edges, null, 2), "utf-8");

  logger.info("link is saved...");

  return {
    success: true,
    edgeId,
    edge: edges[edgeId],
  };
});
