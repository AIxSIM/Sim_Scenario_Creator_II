// 유턴 설정 JSON을 SALT addoncon target용 연결 객체로 변환한다.
import { readFile, stat } from "node:fs/promises";
import { getFilePaths } from "~/server/utils/filepath";
import type { SaltUturnConnection } from "./types";

type SavedUturnLink = {
  linkId: string;
  lanes: number;
  targetLinkId: string;
  targetLanes: number;
};

function isSavedUturnLink(value: unknown): value is SavedUturnLink {
  if (!value || typeof value !== "object") return false;

  const { linkId, lanes, targetLinkId, targetLanes } = value as SavedUturnLink;
  return (
    typeof linkId === "string" &&
    Number.isInteger(lanes) &&
    lanes > 0 &&
    typeof targetLinkId === "string" &&
    Number.isInteger(targetLanes) &&
    targetLanes > 0
  );
}

function generateLaneConnections(
  fromLaneCount: number,
  toLaneCount: number,
): Array<{ fromLane: number; toLane: number }> {
  const connections: Array<{ fromLane: number; toLane: number }> = [];
  const commonLaneCount = Math.min(fromLaneCount, toLaneCount);

  for (let lane = 0; lane < commonLaneCount; lane++) {
    connections.push({ fromLane: lane, toLane: lane });
  }

  for (let fromLane = commonLaneCount; fromLane < fromLaneCount; fromLane++) {
    connections.push({ fromLane, toLane: toLaneCount - 1 });
  }

  for (let toLane = commonLaneCount; toLane < toLaneCount; toLane++) {
    connections.push({ fromLane: fromLaneCount - 1, toLane });
  }

  return connections;
}

export async function generateUturnEvent(
  scenarioId: string,
  eventId: string,
): Promise<SaltUturnConnection[]> {
  const { uturn } = getFilePaths(scenarioId, eventId);

  try {
    await stat(uturn);
    const payload = await readFile(uturn, "utf8");
    const data = JSON.parse(payload);
    const selectedLinks = Array.isArray(data.selectedLinks)
      ? data.selectedLinks
      : [];

    return selectedLinks.filter(isSavedUturnLink).flatMap((link: any) =>
      generateLaneConnections(link.lanes, link.targetLanes).map(
        ({ fromLane, toLane }) => ({
          from: link.linkId,
          to: link.targetLinkId,
          fromLane,
          toLane,
        }),
      ),
    );
  } catch (err) {
    logger.warn("fail to generate uturn events", err);
  }

  return [];
}
