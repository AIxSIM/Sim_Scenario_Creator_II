/**

기능: 원본 node.xml 파일과 수정하거나 추가된 목록을
nodes.json 으로 읽어서 수정된 nodeId 를 가진 Node 목록 업데이트 하고 추가된 Node 목록은 추가한 후 새로운 node.xml 을 생성한다.

입력1: 원본 XML: volume/data/nodes 디렉터리의 모든 XML 파일
입력2: 수정되거나 추가된 Node 목록: volume/scenarios/{scenarioId}/{eventId}/nodes.json

출력: volume/scenarios/{scenarioId}/output/node.xml


// scenarioId를 입력 받으면 하위 이벤트 디렉터리의 nodes.json을 모두 읽고
// 수정된 nodeId의 Node를 원본에서 삭제한 후 병합 결과를 추가한다.
// node.xml 파일에서 nodes.json 의 nodeId 에 해당하는 Node 들을 삭제하고 node.json의 내용을 기반으로 Node 를 추가한다.
// 새로 만들어진 내용은 출력으로 저장한다.

node.xml 포맷
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<nodes xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://sumo.dlr.de/xsd/nodes_file.xsd">
  <node id="1380070901" x="129.11562" y="35.19823" z="0.0" type="priority" radius="1.5" keepClear="true" dong_cd="21090700"/>
  <node id="1380027400" x="129.11819" y="35.19382" z="0.0" type="priority" radius="1.5" keepClear="true" dong_cd="21090700"/>
</nodes>
node.json 포맷
{
  "N1785203904599": {
    "type": "Feature",
    "properties": {
      "NODE_ID": "N1785203904599",
      "newLink": true,
      "IS_USER_ADDED": true,
      "IS_UPDATED": true,
      "isProjectNode": true,
      "IS_TL": true
    },
    "geometry": {
      "type": "Point",
      "coordinates": [
        129.24928813198954,
        35.314041165364614
      ]
    }
  }
}
*/

import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import config from "~/cmd/config";
type NodeFeature = {
  properties: {
    NODE_ID: string;
    IS_TL?: boolean;
    DONG_CD?: string;
    ADM_CD?: string;
  };
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
};

function escapeXmlAttribute(value: string | number) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function toNodeXml(node: NodeFeature) {
  const [x, y] = node.geometry.coordinates;
  const {
    NODE_ID: nodeId,
    IS_TL: isTrafficLight,
    DONG_CD,
    ADM_CD,
  } = node.properties;
  const attributes = [
    ["id", nodeId],
    ["x", x.toFixed(5)],
    ["y", y.toFixed(5)],
    ["z", "0.0"],
    ["type", isTrafficLight ? "traffic_light" : "priority"],
    ...(isTrafficLight ? [["tl", nodeId] as const] : []),
    ["radius", "1.5"],
    ["keepClear", "true"],
    ["dong_cd", DONG_CD || ADM_CD || ""],
  ];

  return `  <node ${attributes
    .map(([name, value]) => `${name}="${escapeXmlAttribute(value)}"`)
    .join(" ")}/>`;
}

export async function mergeNode(
  scenarioId: string,
  outputPath: string,
  regions: string[],
) {
  const scenarioPath = join(config.scenarioPath, scenarioId);
  // const sourceDirectory = join(config.dataPath, "map_xml", "nodes");
  const sourceDirectory = config.mapNodePathXml;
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
    throw new Error("nodes 디렉터리에 XML 파일이 없습니다.");
  }

  const sourceXmls = await Promise.all(
    sourcePaths.map((sourcePath) => readFile(sourcePath, "utf8")),
  );
  const openingTag = sourceXmls[0].match(/<nodes\b[^>]*>/i);

  if (openingTag?.index === undefined) {
    throw new Error("첫 번째 노드 XML에 <nodes> 태그가 없습니다.");
  }

  const closingTag = "</nodes>";
  const sourceContents = sourceXmls.map((xml, index) => {
    const opening = xml.match(/<nodes\b[^>]*>/i);
    const closingTagIndex = xml.lastIndexOf(closingTag);

    if (
      opening?.index === undefined ||
      closingTagIndex === -1 ||
      closingTagIndex < opening.index + opening[0].length
    ) {
      throw new Error(
        `${sourcePaths[index]}에 올바른 <nodes> 문서가 없습니다.`,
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
  const nodes = (
    await Promise.all(
      eventDirectories.map(async (eventId) => {
        const nodesPath = join(scenarioPath, eventId, "nodes.json");

        try {
          const nodesJson = await readFile(nodesPath, "utf8");
          return Object.values(
            JSON.parse(nodesJson) as Record<string, NodeFeature>,
          );
        } catch (error: any) {
          if (error.code === "ENOENT") return [];
          throw error;
        }
      }),
    )
  ).flat();
  const nodesById = new Map(
    nodes.map((node) => [node.properties.NODE_ID, node]),
  );
  const nodeIds = new Set(nodesById.keys());
  const outputNodeIds = new Set<string>();
  const retainedXml = sourceXml.replace(
    /^[ \t]*<node\b[^>]*\bid="([^"]*)"[^>]*\/>[ \t]*\r?\n?/gm,
    (nodeXml, nodeId: string) => {
      const dongCd = nodeXml.match(/\bdong_cd="([^"]*)"/)?.[1];
      if (nodeIds.has(nodeId) || !dongCd ||
        !regions.some((region) => region && dongCd.startsWith(region))) {
        return "";
      }
      outputNodeIds.add(nodeId);
      return nodeXml;
    },
  );
  const closingTagIndex = retainedXml.lastIndexOf(closingTag);

  if (closingTagIndex === -1) {
    throw new Error("node.xml에 </nodes> 태그가 없습니다.");
  }

  const prefix = retainedXml.slice(0, closingTagIndex).trimEnd();
  const filteredNodes = [...nodesById.values()].filter((node) => {
    const dongCd = node.properties.DONG_CD || node.properties.ADM_CD;
    return dongCd &&
      regions.some((region) => region && dongCd.startsWith(region));
  });
  for (const node of filteredNodes) outputNodeIds.add(node.properties.NODE_ID);
  const outputXml = [
    prefix,
    ...filteredNodes.map(toNodeXml),
    closingTag,
    "",
  ].join("\n");

  await mkdir(join(scenarioPath, "output"), { recursive: true });
  await writeFile(outputPath, outputXml, "utf8");
  return [...outputNodeIds];
}
