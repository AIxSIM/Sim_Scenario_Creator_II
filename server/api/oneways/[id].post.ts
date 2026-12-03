// 시나리오 이벤트별 일방통행 목록을 파일에 저장하는 API
import fs from "fs/promises";

type OnewayLink = {
  linkId: string;
  lanes: number;
};

function isOnewayLink(value: unknown): value is OnewayLink {
  if (!value || typeof value !== "object") return false;
  const { linkId, lanes } = value as OnewayLink;
  return typeof linkId === "string" && Number.isFinite(lanes) && lanes > 0;
}

export default defineEventHandler(async (event) => {
  // const projectId = event.context.params?.id;

  const body = await readBody(event);
  const { scenarioId, eventId, selectedLinks, pairs } = body;

  if (
    !Array.isArray(selectedLinks) ||
    !Array.isArray(pairs) ||
    !selectedLinks.every(isOnewayLink) ||
    !pairs.every(isOnewayLink)
  ) {
    throw createError({
      statusCode: 400,
      statusMessage:
        "Invalid body: selectedLinks and pairs must be { linkId, lanes } arrays.",
    });
  }

  const filePaths = getFilePaths(scenarioId, eventId);
  const filePath = filePaths.oneway;
  const baseDir = filePaths.base;

  try {
    await fs.mkdir(baseDir, { recursive: true });

    const data = {
      scenarioId,
      eventId,
      selectedLinks,
      pairs,
      updatedAt: new Date().toISOString(),
    };

    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");

    return {
      success: true,
      message: "One-way settings saved successfully.",
      count: selectedLinks.length,
    };
  } catch (error) {
    console.error("Failed to save oneway.json:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to save one-way settings.",
    });
  }
});
