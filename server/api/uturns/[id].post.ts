// 시나리오 이벤트별 유턴 설정 링크 목록을 파일에 저장하는 API
import fs from "fs/promises";

type UturnLink = {
  linkId: string;
  lanes: number;
  targetLinkId: string;
  targetLanes: number;
};

function isUturnLink(value: unknown): value is UturnLink {
  if (!value || typeof value !== "object") return false;
  const { linkId, lanes, targetLinkId, targetLanes } = value as UturnLink;
  return (
    typeof linkId === "string" &&
    Number.isFinite(lanes) &&
    lanes > 0 &&
    typeof targetLinkId === "string" &&
    Number.isFinite(targetLanes) &&
    targetLanes > 0
  );
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { scenarioId, eventId, selectedLinks } = body;

  if (
    typeof scenarioId !== "string" ||
    typeof eventId !== "string" ||
    !Array.isArray(selectedLinks) ||
    !selectedLinks.every(isUturnLink)
  ) {
    throw createError({
      statusCode: 400,
      statusMessage:
        "Invalid body: scenarioId, eventId, and { linkId, lanes, targetLinkId, targetLanes } selectedLinks are required.",
    });
  }

  const filePaths = getFilePaths(scenarioId, eventId);

  try {
    await fs.mkdir(filePaths.base, { recursive: true });

    const data = {
      scenarioId,
      eventId,
      selectedLinks,
      updatedAt: new Date().toISOString(),
    };

    await fs.writeFile(
      filePaths.uturn,
      JSON.stringify(data, null, 2),
      "utf-8",
    );

    return {
      success: true,
      message: "U-turn settings saved successfully.",
      count: selectedLinks.length,
    };
  } catch (error) {
    console.error("Failed to save uturn.json:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to save U-turn settings.",
    });
  }
});
