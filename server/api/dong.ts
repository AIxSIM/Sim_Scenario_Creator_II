import { defineEventHandler, createError, sendError } from "h3";
import { join } from "path";
import { readFile } from "fs/promises";
import type { Feature, FeatureCollection } from "geojson";

import config from "../../cmd/config";

// 전체 시군구 목록에서 쿼리로 전달받은 시군구만 필터링해서 반환
export default defineEventHandler(async (event) => {
  const { sigunguCds } = getQuery(event);
  const cds = sigunguCds
    ? Array.isArray(sigunguCds)
      ? sigunguCds
      : [sigunguCds]
    : [];

  try {
    const fileContent = await readFile(config.dongsFile, "utf-8");
    const geojson: FeatureCollection = JSON.parse(fileContent);

    if (
      geojson.type !== "FeatureCollection" ||
      !Array.isArray(geojson.features)
    ) {
      throw new Error("Invalid GeoJSON format");
    }

    let filteredFeatures: Feature[] = geojson.features;

    if (cds.length > 0) {
      filteredFeatures = geojson.features.filter((feature) => {
        return (
          feature.properties &&
          cds.includes(feature.properties.DONG_CD.slice(0, 5)) // 앞 5자리: 시군구 코드 (sigungu_cd)
        );
      });
    }

    return {
      type: "FeatureCollection",
      features: filteredFeatures,
    } as FeatureCollection;
  } catch (error: unknown) {
    console.warn("📢", error as Error);
    return sendError(
      event,
      createError({
        statusCode: 500,
        statusMessage: "Failed to fetch GeoJSON features",
        data: error instanceof Error ? error.message : String(error),
      }),
    );
  }
});
