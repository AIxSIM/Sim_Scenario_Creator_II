// extent 기반 공간 검색을 지원하는 API
import { promises as fs } from "node:fs";
import path from "node:path";

import geojsonRbush from "geojson-rbush";

import { getFilePaths } from "~/server/utils/filepath";
import config from "~/cmd/config";

type MapMode = "json" | "xml" | "all";

const _trees: Partial<Record<MapMode, ReturnType<typeof geojsonRbush>>> = {};

const runtimeConfig = useRuntimeConfig();

const mapMode = runtimeConfig.mapMode;

function isMapMode(value: unknown): value is MapMode {
  return value === "json" || value === "xml" || value === "all";
}

export async function getTree(mode: MapMode) {
  if (!_trees[mode]) {
    const mapSources = [
      {
        mode: "json" as const,
        mapPath: config.mapNodePath,
        extension: ".geojson",
      },
      {
        mode: "xml" as const,
        mapPath: path.join(config.dataPath, "map_xml", "nodes"),
        extension: ".xml",
      },
    ].filter((source) => mode === "all" || source.mode === mode);
    const nodeIds = new Set<string>();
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
                  return parseXmlNodeFeatures(data);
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
        const nodeId = feature.properties?.NODE_ID;
        if (typeof nodeId !== "string") return true;
        if (nodeIds.has(nodeId)) return false;

        nodeIds.add(nodeId);
        return true;
      });

    const tree = geojsonRbush();
    tree.load({ type: "FeatureCollection", features });
    _trees[mode] = tree;
    logger.info(`도로망(노드) ${mode} 정보가 로드 되었습니다.`);
  }
  return _trees[mode]!;
}

function parseXmlNodeFeatures(xml: string) {
  const features: any[] = [];

  for (const match of xml.matchAll(/<node\b([^>]*)\/>/g)) {
    const attributes: Record<string, string> = {};
    for (const [, name, value] of (match[1] ?? "").matchAll(
      /([\w:-]+)="([^"]*)"/g,
    )) {
      attributes[name] = value;
    }

    const longitude = Number(attributes.x);
    const latitude = Number(attributes.y);
    if (
      !attributes.id ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude)
    ) {
      continue;
    }

    features.push({
      type: "Feature",
      properties: {
        NODE_ID: attributes.id,
        NODE_TYPE: attributes.type,
        IS_TL: attributes.type === "traffic_light",
        ADM_CD: attributes.dong_cd,
      },
      geometry: { type: "Point", coordinates: [longitude, latitude] },
    });
  }

  return features;
}

/**
 * 노드(교차로)목록을 반환한다.
 * 1. extent 에 포함되는 노드 검색
 * 2. 수정되거나 추가된 노드목록 조회 (nodes.json 파일에 추가/수정된 노드 목록 저장)
 * 3. 반환
 */
export default defineEventHandler(async (event) => {
  try {
    const query = getQuery(event);
    const scenarioId: string = query.scenarioId as string;
    const eventId: string = query.eventId as string;
    const extentPayload = query.extent as string;
    // const mode: MapMode = query.mode === "xml" ? "xml" : "json";
    const mode: MapMode = isMapMode(mapMode) ? mapMode : "json";

    if (!scenarioId) {
      throw createError({
        statusCode: 400,
        statusMessage: "scenarioId is missed",
      });
    }

    if (!extentPayload) {
      throw createError({
        statusCode: 400,
        statusMessage: "extent is missed",
      });
    }

    const extent = JSON.parse(extentPayload);
    const tree = await getTree(mode);

    let projectNodes: any[] = [];

    const modifiedNodes = new Set<string>();
    const filePaths = getFilePaths(scenarioId, eventId);

    try {
      // 수정되거나 추가된 노드 목록을 불러온다.
      const nodesData = await fs.readFile(filePaths.nodes, "utf-8");
      const nodesObj = JSON.parse(nodesData);
      projectNodes = Object.values(nodesObj).map((node: any) => {
        node.properties.isProjectNode = true;
        return node;
      });
    } catch (error) {
      // ignore
    }

    try {
      // 신호목록에 아이디가 있는지 확인(있으면 수정된 노드)
      // signals.json
      const signalsData = await fs.readFile(filePaths.signals, "utf-8");
      const signals = JSON.parse(signalsData);
      Object.keys(signals).forEach((id) => modifiedNodes.add(id));
    } catch (error) {
      // ignore
    }

    try {
      // 커넥션 목록에 아이디가 있는지 확인(있으면 수정된 노드)
      // connections.json
      const connectionsData = await fs.readFile(filePaths.connections, "utf-8");
      const connByNodeId = JSON.parse(connectionsData);
      Object.keys(connByNodeId).forEach((nodeId) => modifiedNodes.add(nodeId));
    } catch (error) {
      // ignore
    }

    let nodes: any[] = searchNodes(tree, extent);
    const nodes_ = nodes.map((node: any) => {
      return {
        ...node,
        properties: {
          ...node.properties,
          IS_UPDATED: modifiedNodes.has(node.properties.NODE_ID || "")
            ? true
            : false,
        },
      };
    });

    return [...nodes_, ...projectNodes];
  } catch (error) {
    logger.warn("Error reading node map file:", error);
    throw createError({
      statusCode: 500,
      statusMessage: "Failed to read node map file",
    });
  }
});

function searchNodes(tree: any, extent: any) {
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
