import fs from "fs/promises";

import { getFilePaths, getBaseDir } from "~/server/utils/filepath";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { scenarioId, eventId, nodeId, connections, isTL } = body;

  logger.info("커넥션정보저장", {
    scenarioId,
    eventId,
    nodeId,
  });

  if (!scenarioId || !eventId) {
    throw createError({
      statusCode: 400,
      statusText: "scenarioId and eventId are required for saving connections.",
    });
  }

  const baseDir = getBaseDir(scenarioId, eventId);
  const filePaths = getFilePaths(scenarioId, eventId);

  // Ensure directory exists
  try {
    await fs.mkdir(baseDir, { recursive: true });
  } catch (err) {
    console.error("Failed to create directory:", err);
  }

  // Load existing connections
  let allConnections: Record<string, any> = {};
  try {
    const data = await fs.readFile(filePaths.connections, "utf-8");
    allConnections = JSON.parse(data);
  } catch (err) {
    // File might not exist yet, which is fine
  }

  // Update or create entry
  allConnections[nodeId] = {
    scenarioId,
    eventId,
    nodeId,
    connections,
    ...(typeof isTL === "boolean"
      ? { isTL }
      : typeof allConnections[nodeId]?.isTL === "boolean"
        ? { isTL: allConnections[nodeId].isTL }
        : {}),
    updatedAt: new Date().toISOString(),
  };

  // Save back to file
  await fs.writeFile(
    filePaths.connections,
    JSON.stringify(allConnections, null, 2),
    "utf-8",
  );

  logger.info(`[${nodeId}] 커넥션정보가 성공적으로 저장됨`);

  return {
    success: true,
    connections,
    ...(typeof isTL === "boolean" ? { isTL } : {}),
  };
});
