// 시나리오 이벤트별 일방통행 목록을 파일에 저장하는 API
import fs from "fs/promises";
import * as turf from "@turf/turf";
import {
  filterLineStringsInCircle,
  filterLineStringsInPolygon,
  normalizePolygonCoordinates,
} from "~/utils/maputils";
import { getTree } from "~/server/api/edges/index.get";

function getLineCoordinates(link: any): number[][] {
  if (link.geometry?.type === "LineString") {
    return link.geometry.coordinates;
  }

  if (link.geometry?.type === "MultiLineString") {
    return link.geometry.coordinates[0] || [];
  }

  return [];
}

function isCoordinateInArea(coordinate: number[], area: any) {
  const point = turf.point(coordinate);

  return turf.booleanPointInPolygon(point, area);
}

function getLinkId(link: any) {
  return link.properties?.LINK_ID;
}

export default defineEventHandler(async (event) => {
  logger.info("start creating access control process");
  const body = await readBody(event);
  const { scenarioId, eventId, area, areaId, areaId2 } = body;
  logger.info("scenario event:", {
    scenarioId,
    eventId,
    areaId,
    areaId2,
  });

  if (!scenarioId || !eventId) {
    throw createError({
      statusCode: 400,
      statusMessage: "scenarioId and eventId are required",
    });
  }

  const polygonCoordinates =
    area.type === "polygon"
      ? normalizePolygonCoordinates(area.coordinates)
      : [];

  if (area.type === "polygon" && polygonCoordinates.length < 4) {
    throw createError({
      statusCode: 400,
      statusMessage: "polygon area coordinates are invalid",
    });
  }

  const areaBoundary =
    area.type === "polygon"
      ? turf.polygon([polygonCoordinates])
      : turf.circle(turf.point([area.center.x, area.center.y]), area.radius, {
          units: "meters",
        });
  logger.info("area.type:", area.type);
  const linkGeojson = (await getTree()).all();
  const inside =
    area.type === "polygon"
      ? // ? linkGeojson.features.filter((link: any) =>
        //     isLinkWithinArea(link, areaBoundary),
        //   )
        filterLineStringsInPolygon(
          linkGeojson.features,
          areaBoundary.geometry.coordinates,
        )
      : filterLineStringsInCircle(
          linkGeojson.features,
          area.center.x,
          area.center.y,
          area.radius,
        );

  const inboundEdges = linkGeojson.features
    .filter((link: any) => {
      const coordinates = getLineCoordinates(link);
      const start = coordinates[0];
      const end = coordinates[coordinates.length - 1];

      if (!start || !end) {
        console.log("start or end not exists");
        return false;
      }

      const isStartInside = isCoordinateInArea(start, areaBoundary);
      const isEndInside = isCoordinateInArea(end, areaBoundary);

      return !isStartInside && isEndInside;
    })
    .map(getLinkId)
    .filter(Boolean);

  const outboundEdges = linkGeojson.features
    .filter((link: any) => {
      const coordinates = getLineCoordinates(link);
      const start = coordinates[0];
      const end = coordinates[coordinates.length - 1];

      if (!start || !end) {
        return false;
      }

      const isStartInside = isCoordinateInArea(start, areaBoundary);
      const isEndInside = isCoordinateInArea(end, areaBoundary);

      return isStartInside && !isEndInside;
    })
    .map(getLinkId)
    .filter(Boolean);

  const insideEdges = inside.map((edge: any) => {
    return edge.properties.LINK_ID;
  });

  const filePaths = getFilePaths(scenarioId, eventId);
  const filePath = filePaths.accessControls;
  const baseDir = filePaths.base;

  logger.info("edge info:", {
    inbound: inboundEdges?.length,
    outbout: outboundEdges?.length,
    inside: inside?.length,
  });

  try {
    await fs.mkdir(baseDir, { recursive: true });

    const data = {
      scenarioId,
      eventId,
      data: {
        inboundEdges: inboundEdges,
        outboundEdges: outboundEdges,
        insideEdges: insideEdges,
      },
      updatedAt: new Date().toISOString(),
    };

    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");

    return {
      success: true,
      message: "Saved successfully.",

      data: {
        inboundEdges: inboundEdges,
        outboundEdges: outboundEdges,
        insideEdges: insideEdges,
      },
    };
  } catch (error) {
    console.error("Failed to save oneway.json:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to save one-way settings.",
    });
  }
});
