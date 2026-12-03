import fs from "fs/promises";

import { getFilePaths, getBaseDir } from "~/server/utils/filepath";
import { logger } from "~/server/utils/logger";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const {
    scenarioId,
    eventId,
    nodeId,
    nodeName: crossName,
    phases,
    schedules,
  } = body;

  logger.info("update signals", {
    scenarioId,
    eventId,
  });
  if (!scenarioId || !eventId) {
    throw createError({
      statusCode: 404,
      statusMessage: "Not Found",
      message: `scenarioId and eventId are required`,
    });
  }

  logger.info("save tss", {
    scenarioId,
    eventId,
  });

  const baseDir = getBaseDir(scenarioId);
  const filePaths = getFilePaths(scenarioId, eventId);

  await fs.mkdir(baseDir, { recursive: true });

  // Load existing signals
  let signals: Record<string, any> = {};
  logger.warn(`target file: ${filePaths.signals}`);

  try {
    const data = await fs.readFile(filePaths.signals, "utf-8");
    signals = JSON.parse(data);
  } catch (err) {
    //
  }

  // Use nodeId as the key
  const key = nodeId;

  // Update or create entry
  signals[key] = {
    projectId: scenarioId,
    scenarioId: scenarioId,
    eventId: eventId,
    nodeId,
    crossName,
    phases,
    schedules,
    updatedAt: new Date().toISOString(),
  };

  // Save back to file
  await fs.writeFile(
    filePaths.signals,
    JSON.stringify(signals, null, 2),
    "utf-8",
  );
  logger.info(`[${nodeId}] 신호정보가 성공적으로 저장됨`);
  return {
    success: true,
    phases: body.phases,
  };
});
