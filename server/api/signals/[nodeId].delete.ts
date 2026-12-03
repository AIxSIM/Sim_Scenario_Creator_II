import fs from "fs/promises";

import { getFilePaths } from "~/server/utils/filepath";

export default defineEventHandler(async (event) => {
  const nodeId = event.context.params?.nodeId;
  const body = await readBody(event);

  const { scenarioId, eventId } = body;

  if (!scenarioId || !eventId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: `scenarioId or eventId is required`,
    });
  }

  if (!nodeId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: `nodeId is required`,
    });
  }

  const filePaths = getFilePaths(scenarioId, eventId);

  let signalDeleted = false;
  let connectionDeleted = false;

  // 1. Delete from signals.json
  try {
    const data = await fs.readFile(filePaths.signals, "utf-8");
    const signals = JSON.parse(data);
    if (signals[nodeId]) {
      delete signals[nodeId];
      await fs.writeFile(
        filePaths.signals,
        JSON.stringify(signals, null, 2),
        "utf-8",
      );
      signalDeleted = true;
    }

    // 2. Delete from connections.json

    const data2 = await fs.readFile(filePaths.connections, "utf-8");
    const connections = JSON.parse(data2);
    if (connections[nodeId]) {
      delete connections[nodeId];
      await fs.writeFile(
        filePaths.connections,
        JSON.stringify(connections, null, 2),
        "utf-8",
      );
      connectionDeleted = true;
    }
  } catch (err) {
    throw createError({
      statusCode: 500,
      statusMessage: "Internal Server Error",
      message: `Failed to delete signal - ${err}`,
    });
  }

  return {
    success: signalDeleted || connectionDeleted,
    nodeId,
    signalDeleted,
    connectionDeleted,
  };
});
