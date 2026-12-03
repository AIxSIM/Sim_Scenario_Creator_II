// 이벤트 영역에 대한 접근제한 설정 API

import fs from "fs/promises";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { scenarioId, eventId, target, areaId } = body;
  logger.info("delete access control", {
    scenarioId,
    eventId,
    areaId,
    target,
  });

  if (!scenarioId || !eventId) {
    throw createError({
      statusCode: 400,
      statusMessage: "scenarioId and eventId are required",
    });
  }

  const filePaths = getFilePaths(scenarioId, eventId);
  const filePath = filePaths.accessControls;

  try {
    const payload = await fs.readFile(filePath, "utf-8");
    const accessControlInfo = JSON.parse(payload);

    if (target === "inboundEdges") {
      accessControlInfo.data.inboundEdges = [];
    } else if (target == "outboundEdges") {
      accessControlInfo.data.outboundEdges = [];
    }

    const data = {
      ...accessControlInfo,
    };

    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");

    return {
      success: true,
      message: "Saved successfully.",
    };
  } catch (error) {
    console.error("Failed to save access control information:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to save access control information",
    });
  }
});
