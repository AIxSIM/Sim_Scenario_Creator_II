import { readFile, stat } from "node:fs/promises";
import { getFilePaths } from "~/server/utils/filepath";
import type { SaltEventTarget } from "./types";

export async function generateAccessControlEvent(
  scenarioId: string,
  eventId: string,
): Promise<SaltEventTarget[]> {
  const { accessControls } = getFilePaths(scenarioId, eventId);
  const events = [];
  try {
    const fileStats = await stat(accessControls);
    const payload = await readFile(accessControls, "utf8");
    const data = JSON.parse(payload);
    const { inboundEdges, outboundEdges, insideEdges } = data.data;

    events.push({
      id: "",
      state: "restrict",
      edges: inboundEdges.join(" "),
    });

    events.push({
      id: "",
      state: "evacuation",
      edges: insideEdges.join(" "),
    });
    return events;
  } catch (err) {
    logger.warn("fail to generate access control events", err);
  }

  return [];
}
