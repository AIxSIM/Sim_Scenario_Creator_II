import { mkdir, readFile, readdir, writeFile, stat } from "node:fs/promises";
import { getFilePaths } from "~/server/utils/filepath";
import type { SaltEventTarget } from "./types";

export async function generateOnewayEvent(
  scenarioId: string,
  eventId: string,
): Promise<SaltEventTarget[]> {
  const { oneway } = getFilePaths(scenarioId, eventId);
  const eventsByCapacity = new Map<
    number,
    SaltEventTarget & { capacity: number }
  >();
  try {
    const fileStats = await stat(oneway);
    const payload = await readFile(oneway, "utf8");
    const data = JSON.parse(payload);
    const { selectedLinks = [], pairs = [] } = data;

    for (let i = 0; i < selectedLinks.length; i++) {
      const link = selectedLinks[i];
      const pairedLink = pairs[i];

      const pairLinks = pairedLink ? pairedLink.lanes : 0;

      const totalLanes = link.lanes + pairLinks;

      const capacity1 = totalLanes / link.lanes;
      const capacity2 = 0;

      for (const [edgeId, capacity] of [
        [link.linkId, capacity1],
        [pairedLink?.linkId || "", capacity2],
      ] as const) {
        const event = eventsByCapacity.get(capacity);

        if (event) {
          event.edges += ` ${edgeId}`;
          continue;
        }

        eventsByCapacity.set(capacity, {
          id: "",
          state: "controlled",
          edges: edgeId,
          capacity,
        });
      }
    }

    return [...eventsByCapacity.values()];

    // console.log(data);
  } catch (err) {
    logger.warn("fail to generate oneway events", err);
  }

  return [];
}
