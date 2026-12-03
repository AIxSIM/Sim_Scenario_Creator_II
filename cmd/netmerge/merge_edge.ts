/**

기능: 원본 edge.xml 파일과 수정하거나 추가된 목록을 edges.json 으로 읽어서
수정된 edgeId 를 가진 Edge 목록 업데이트 하고 추가된 Edge 목록은 추가한 후 새로운 edge.xml 을 생성한다.

입력1: 원본 XML: volume/data/map_xml/links 디렉터리의 모든 XML 파일
입력2: 수정되거나 추가된 Node 목록: volume/scenarios/{scenarioId}/{eventId}/edges.json

출력: volume/scenarios/{scenarioId}/output/edge.xml


// scenarioId를 입력 받으면 하위 이벤트 디렉터리의 edges.json을 모두 읽고
// 수정된 edgeId의 Edge를 원본에서 삭제한 후 병합 결과를 추가한다.
// edge.xml 파일에서 edges.json 의 edgeId 에 해당하는 Edge 들을 삭제하고 edges.json의 내용을 기반으로 Edge 를 추가한다.
// 새로 만들어진 내용은 출력으로 저장한다.

edge.xml 포맷
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<edges xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://sumo.dlr.de/xsd/edges_file.xsd">
  <edge id="1380119600" from="1380027802" to="1380028202" priority="0" numLanes="1" speed="30" shape="129.118631,35.198909 129.117641,35.199173 129.116228,35.199521" dong_cd="21090700" edge_len="229" left_pocket="-1" right_pocket="-1" blanest="0"/>
  <edge id="1380119500" from="1380028202" to="1380027802" priority="0" numLanes="1" speed="30" shape="129.116191,35.199418 129.117602,35.199069 129.118591,35.198806" dong_cd="21090700" edge_len="229" left_pocket="-1" right_pocket="-1" blanest="0"/>

edge.json 포맷

*/

import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import config from "~/cmd/config";
type Position = [number, number];

type EdgeFeature = {
  properties: {
    LINK_ID: string;
    F_NODE: string;
    T_NODE: string;
    LANES?: number;
    MAX_SPD?: number;
    ADM_CD?: string;
    DONG_CD?: string;
    LENGTH?: number;
  };
  geometry:
    | {
        type: "MultiLineString";
        coordinates: Position[][];
      }
    | {
        type: "LineString";
        coordinates: Position[];
      }
    | null;
};

function escapeXmlAttribute(value: string | number) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatShape(geometry: NonNullable<EdgeFeature["geometry"]>) {
  const lines =
    geometry.type === "MultiLineString"
      ? geometry.coordinates
      : [geometry.coordinates];

  return lines
    .flat()
    .map(
      ([longitude, latitude]) =>
        `${longitude.toFixed(6)},${latitude.toFixed(6)}`,
    )
    .join(" ");
}

function toEdgeXml(edge: EdgeFeature) {
  if (!edge.geometry) {
    throw new Error(
      `엣지 ${edge.properties.LINK_ID}에 shape를 생성할 geometry가 없습니다.`,
    );
  }

  const { LINK_ID, F_NODE, T_NODE, LANES, MAX_SPD, ADM_CD, DONG_CD, LENGTH } =
    edge.properties;
  const attributes = [
    ["id", LINK_ID],
    ["from", F_NODE],
    ["to", T_NODE],
    ["priority", "0"],
    ["numLanes", LANES || 1],
    ["speed", MAX_SPD ?? 30],
    ["shape", formatShape(edge.geometry)],
    ["dong_cd", DONG_CD || ADM_CD || ""],
    ["edge_len", Math.round(LENGTH ?? 0)],
    ["left_pocket", "-1"],
    ["right_pocket", "-1"],
    ["blanest", "0"],
  ];

  return `  <edge ${attributes
    .map(([name, value]) => `${name}="${escapeXmlAttribute(value)}"`)
    .join(" ")}/>`;
}

export async function mergeEdge(
  scenarioId: string,
  outputPath: string,
  regions: string[],
) {
  const scenarioPath = join(config.scenarioPath, scenarioId);
  // const sourceDirectory = join(config.dataPath, "map_xml", "links");
  const sourceDirectory = config.mapLinkPathXml;
  // const outputPath = join(scenarioPath, "output", "edge.xml");

  const [sourceEntries, entries] = await Promise.all([
    readdir(sourceDirectory, { withFileTypes: true }),
    readdir(scenarioPath, { withFileTypes: true }),
  ]);
  const sourcePaths = sourceEntries
    .filter(
      (entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".xml"),
    )
    .map((entry) => join(sourceDirectory, entry.name))
    .sort();

  if (sourcePaths.length === 0) {
    throw new Error("links 디렉터리에 XML 파일이 없습니다.");
  }

  const sourceXmls = await Promise.all(
    sourcePaths.map((sourcePath) => readFile(sourcePath, "utf8")),
  );
  const openingTag = sourceXmls[0].match(/<edges\b[^>]*>/i);

  if (openingTag?.index === undefined) {
    throw new Error("첫 번째 링크 XML에 <edges> 태그가 없습니다.");
  }

  const closingTag = "</edges>";
  const sourceContents = sourceXmls.map((xml, index) => {
    const opening = xml.match(/<edges\b[^>]*>/i);
    const closingTagIndex = xml.lastIndexOf(closingTag);

    if (
      opening?.index === undefined ||
      closingTagIndex === -1 ||
      closingTagIndex < opening.index + opening[0].length
    ) {
      throw new Error(
        `${sourcePaths[index]}에 올바른 <edges> 문서가 없습니다.`,
      );
    }

    return xml.slice(opening.index + opening[0].length, closingTagIndex).trim();
  });
  const sourceXml = [
    sourceXmls[0].slice(0, openingTag.index + openingTag[0].length),
    ...sourceContents.filter(Boolean),
    closingTag,
    "",
  ].join("\n");
  const eventDirectories = entries
    .filter((entry) => entry.isDirectory() && entry.name !== "output")
    .map((entry) => entry.name)
    .sort();
  const edges = (
    await Promise.all(
      eventDirectories.map(async (eventId) => {
        const edgesPath = join(scenarioPath, eventId, "edges.json");

        try {
          const edgesJson = await readFile(edgesPath, "utf8");
          return Object.values(
            JSON.parse(edgesJson) as Record<string, EdgeFeature>,
          );
        } catch (error: any) {
          if (error.code === "ENOENT") return [];
          throw error;
        }
      }),
    )
  ).flat();
  const edgesById = new Map(
    edges.map((edge) => [edge.properties.LINK_ID, edge]),
  );
  const edgeIds = new Set(edgesById.keys());
  const retainedXml = sourceXml.replace(
    /^[ \t]*<edge\b[^>]*\bid="([^"]*)"[^>]*\/>[ \t]*\r?\n?/gm,
    (edgeXml, edgeId: string) => {
      const dongCd = edgeXml.match(/\bdong_cd="([^"]*)"/)?.[1];
      return edgeIds.has(edgeId) || !dongCd ||
        !regions.some((region) => region && dongCd.startsWith(region))
        ? ""
        : edgeXml;
    },
  );
  const closingTagIndex = retainedXml.lastIndexOf(closingTag);

  if (closingTagIndex === -1) {
    throw new Error("edge.xml에 </edges> 태그가 없습니다.");
  }

  const prefix = retainedXml.slice(0, closingTagIndex).trimEnd();
  const outputXml = [
    prefix,
    ...[...edgesById.values()]
      .filter((edge) => {
        const dongCd = edge.properties.DONG_CD || edge.properties.ADM_CD;
        return edge.geometry && dongCd &&
          regions.some((region) => region && dongCd.startsWith(region));
      })
      .map(toEdgeXml),
    closingTag,
    "",
  ].join("\n");

  await mkdir(join(scenarioPath, "output"), { recursive: true });
  await writeFile(outputPath, outputXml, "utf8");
}
