import { promises as fs } from "node:fs";

import { getFilePaths } from "~/server/utils/filepath";

export default defineEventHandler(async (event) => {
  const nodeId = event.context.params?.id;
  const body = await readBody(event);
  const { scenarioId, eventId } = body;

  if (!nodeId || !scenarioId || !eventId) {
    throw createError({
      statusCode: 400,
      statusMessage: "nodeId or scenarioId or eventId is missing",
    });
  }

  const filePaths = getFilePaths(scenarioId, eventId);
  const nodeFile = filePaths.nodes;

  try {
    const nodesData = await fs.readFile(nodeFile, "utf-8");
    const nodes: Record<string, any> = JSON.parse(nodesData);

    if (nodes[nodeId]) {
      delete nodes[nodeId];
      await fs.writeFile(nodeFile, JSON.stringify(nodes, null, 2));
      return { success: true, nodeId };
    }

    return { success: false, message: `Node[${nodeId}] not found` };
  } catch (error) {
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to delete node - " + error,
    });
  }
});
