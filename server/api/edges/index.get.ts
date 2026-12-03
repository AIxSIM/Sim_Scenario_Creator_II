import { promises as fs } from "node:fs";
import path from "node:path";

import geojsonRbush from "geojson-rbush";

import config from "~/cmd/config";
import { getFilePaths } from "~/server/utils/filepath";

type MapMode = "json" | "xml" | "all";
const runtimeConfig = useRuntimeConfig();

const mapMode = runtimeConfig.mapMode;
const _trees: Partial<Record<MapMode, ReturnType<typeof geojsonRbush>>> = {};

function isMapMode(value: unknown): value is MapMode {
  return value === "json" || value === "xml" || value === "all";
}

function parseXmlEdgeFeatures(xml: string) {
  const features: any[] = [];

  for (const match of xml.matchAll(/<edge\b([^>]*)\/>/g)) {
    const attributes: Record<string, string> = {};
    for (const [, name, value] of (match[1] ?? "").matchAll(
      /([\w:-]+)="([^"]*)"/g,
    )) {
      attributes[name] = value;
    }

    const coordinates = (attributes.shape ?? "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((point) => point.split(",").map(Number))
      .filter(
        ([longitude, latitude]) =>
          Number.isFinite(longitude) && Number.isFinite(latitude),
      );
    if (!attributes.id || coordinates.length < 2) continue;

    features.push({
      type: "Feature",
      properties: {
        LINK_ID: attributes.id,
        F_NODE: attributes.from,
        T_NODE: attributes.to,
        LANES: Number(attributes.numLanes ?? 1),
        MAX_SPD: Number(attributes.speed ?? 0),
        ADM_CD: attributes.dong_cd,
        LENGTH: Number(attributes.edge_len ?? 0),
      },
      geometry: { type: "MultiLineString", coordinates: [coordinates] },
    });
  }

  return features;
}

function searchEdges(tree: any, extent: any) {
  const edgeGeojson = tree.search({
    type: "Feature",
    geometry: {
      type: "Polygon",
      coordinates: [
        [
          [extent.xmin, extent.ymin],
          [extent.xmax, extent.ymin],
          [extent.xmax, extent.ymax],
          [extent.xmin, extent.ymax],
          [extent.xmin, extent.ymin],
        ],
      ],
    },
  });
  return edgeGeojson.features;
}

async function readProjectEdges(path: string) {
  let projectEdges: Record<string, any> = {};

  try {
    const projectEdgePayload = await fs.readFile(path, "utf-8");
    projectEdges = JSON.parse(projectEdgePayload);
  } catch (err) {
    // ignore
  }

  return projectEdges;
}

function getUpdatedEdges(edgesBase: any[], projectEdges: Record<string, any>) {
  const baseLinkIds = new Set(
    edgesBase
      .map((feature: any) => feature.properties?.LINK_ID)
      .filter(
        (linkId: unknown): linkId is string => typeof linkId === "string",
      ),
  );

  const edgesUpdated = edgesBase.map((feature: any) => {
    const linkId = feature.properties?.LINK_ID;

    if (linkId && projectEdges[linkId]) {
      const original = { ...feature.properties };
      const savedProps =
        projectEdges[linkId].properties || projectEdges[linkId];

      const newFeature = {
        ...feature,
        properties: {
          ...feature.properties,
          ...savedProps,
          IS_UPDATED: true,
          _original: original,
        },
      };
      return newFeature;
    }

    return feature;
  });

  const edgesAdded = Object.entries(projectEdges)
    .filter(([linkId, feature]) => {
      const projectLinkId = feature.properties?.LINK_ID || linkId;
      return !baseLinkIds.has(projectLinkId);
    })
    .map(([, feature]) => feature);

  return [...edgesUpdated, ...edgesAdded];
}

export async function getTree(mode: MapMode = "xml") {
  if (!_trees[mode]) {
    const mapSources = [
      {
        mode: "json" as const,
        mapPath: config.mapLinkPath,
        extension: ".geojson",
      },
      {
        mode: "xml" as const,
        mapPath: path.join(config.dataPath, "map_xml", "links"),
        extension: ".xml",
      },
    ].filter((source) => mode === "all" || source.mode === mode);
    const linkIds = new Set<string>();
    const features = (
      await Promise.all(
        mapSources.map(async (source) => {
          const files = await fs.readdir(source.mapPath, { recursive: true });
          const mapFiles = files
            .filter((file) => file.endsWith(source.extension))
            .sort();
          return (
            await Promise.all(
              mapFiles.map(async (file) => {
                const data = await fs.readFile(
                  path.join(source.mapPath, file),
                  "utf-8",
                );
                if (source.mode === "xml") {
                  return parseXmlEdgeFeatures(data);
                }
                const geojson = JSON.parse(data);
                return Array.isArray(geojson.features) ? geojson.features : [];
              }),
            )
          ).flat();
        }),
      )
    )
      .flat()
      .filter((feature: any) => {
        const linkId = feature.properties?.LINK_ID;
        if (typeof linkId !== "string") return true;
        if (linkIds.has(linkId)) return false;

        linkIds.add(linkId);
        return true;
      });

    const tree = geojsonRbush();
    tree.load({ type: "FeatureCollection", features });
    _trees[mode] = tree;
    logger.info(`도로망(링크) ${mode} 정보가 로드 되었습니다.`);
  }
  return _trees[mode]!;
}

export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const scenarioId = query.scenarioId as string;
    const eventId = query.eventId as string;
    const extentPayload = query.extent as string;

    if (!scenarioId) {
      logger.warn("scenarioId is required");
      return [];
    }

    if (!extentPayload) {
      logger.warn("extent is required");
      return [];
    }

    const extent = JSON.parse(extentPayload);
    const tree = await getTree();
    const edges = searchEdges(tree, extent);

    // 특정 이벤트가 선택된 상태가 아니면 시나리오 수준의 엣지 목록을 반환한다.
    if (!eventId) {
      return edges;
    }

    const filePaths = getFilePaths(scenarioId, eventId);

    // 업데이트되거나 새로 추가된 링크 목록
    const scenarioEdges: Record<string, any> = await readProjectEdges(
      filePaths.edges,
    );

    return getUpdatedEdges(edges, scenarioEdges);
  } catch (error) {
    logger.warn("Error reading edge map file:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to read edge map file",
    });
  }
});
