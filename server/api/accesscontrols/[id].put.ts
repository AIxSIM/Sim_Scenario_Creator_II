// 시나리오 이벤트별 일방통행 목록을 파일에 저장하는 API
import fs from "fs/promises";
import * as turf from "@turf/turf";
import {
  filterLineStringsIntersectsCircle,
  filterLineStringsInCircle,
} from "~/utils/maputils";
import config from "~/cmd/config";

function getLineCoordinates(link: any): number[][] {
  if (link.geometry?.type === "LineString") {
    return link.geometry.coordinates;
  }

  if (link.geometry?.type === "MultiLineString") {
    return link.geometry.coordinates[0] || [];
  }

  return [];
}

function isCoordinateInCircle(coordinate: number[], circle: any) {
  const point = turf.point(coordinate);

  return turf.booleanPointInPolygon(point, circle);
}

function getLinkId(link: any) {
  return link.properties?.LINK_ID;
}

export default defineEventHandler(async (event) => {
  logger.info("start creating access control process");
  const body = await readBody(event);
  const { scenarioId, eventId, data: target } = body;
  logger.info("scenario event:", {
    scenarioId,
    eventId,
  });

  if (!scenarioId || !eventId) {
    throw createError({
      statusCode: 400,
      statusMessage: "scenarioId and eventId are required",
    });
  }

  // const data = await fs.readFile(config.linkInputFile, "utf-8");
  // const linkGeojson = JSON.parse(data);
  // const areaCircle = turf.circle(
  //   turf.point([area.center.x, area.center.y]),
  //   area.radius,
  //   { units: "meters" },
  // );

  const filePaths = getFilePaths(scenarioId, eventId);
  const filePath = filePaths.accessControls;
  const baseDir = filePaths.base;
  let data;
  try {
    await fs.mkdir(baseDir, { recursive: true });

    const savedData = await fs.readFile(filePath, "utf-8");
    data = JSON.parse(savedData);
  } catch (err) {
    data = {
      scenarioId,
      eventId,
      data: {
        inboundEdges: [],
        outboundEdges: [],
        insideEdges: [],
      },
    };
  }

  const accessControlData = data.data || {};
  const inboundEdges = new Set<string>(accessControlData.inboundEdges || []);
  const outboundEdges = new Set<string>(accessControlData.outboundEdges || []);

  if (target.type === "add") {
    inboundEdges.add(target.inboundLinkId);
    if (target.outboundLinkId) outboundEdges.add(target.outboundLinkId);
  } else if (target.type === "remove") {
    inboundEdges.delete(target.inboundLinkId);
    if (target.outboundLinkId) outboundEdges.delete(target.outboundLinkId);
  }

  data = {
    ...data,
    scenarioId,
    eventId,
    data: {
      ...accessControlData,
      inboundEdges: Array.from(inboundEdges),
      outboundEdges: Array.from(outboundEdges),
      insideEdges: accessControlData.insideEdges || [],
    },
    updatedAt: new Date().toISOString(),
  };

  try {
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");

    return {
      success: true,
      message: "Saved successfully.",
    };
  } catch (error) {
    console.error("Failed to save oneway.json:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to save settings.",
    });
  }
});
