/**

기능: 원본 connection.xml 파일과 수정하거나 추가된 목록을 connectoins.json 으로 읽어서 수정된 nodeId 를 가진 connection 목록은 업데이트 하고 추가된 connection 목록은 추가한 후 새로운 connection.xml 을 생성한다.
입력1: 원본 XML: volume/data/map_xml/connections 디렉터리의 모든 XML 파일
입력2: 수정되거나 추가된 connection 목록: volume/scenarios/{scenarioId}/{eventId}/connections.json
출력: volume/scenarios/{scenarioId}/output/connections.xml


// scenarioId를 입력 받으면 하위 이벤트 디렉터리의 connections.json을 모두 읽고
// 수정된 nodeId의 connection을 원본에서 삭제한 후 병합 결과를 추가한다.
// connection.xml 파일에서 tss.json 의 nodeId 에 해당하는 connection 들을 삭제하고 tss.json의 내용을 기반으로 connection 을 추가한다.
// 새로 만들어진 내용은 출력으로 저장한다.

connection.xml 포맷
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<connections>
  <connection from="1450053408" to="1450053403" fromLane="0" toLane="0" tl="1450145400" linkIndex="0"/>
  <connection from="1450053408" to="1450053403" fromLane="1" toLane="1" tl="1450145400" linkIndex="1"/>
  <connection from="1450053408" to="1450339700" fromLane="1" toLane="0" tl="1450145400" linkIndex="2"/>
  <connection from="1450053408" to="1450053307" fromLane="1" toLane="1" tl="1450145400" linkIndex="3"/>
  <connection from="1450339800" to="1450053307" fromLane="0" toLane="0" tl="1450145400" linkIndex="4"/>
</connections>

connections.json 포맷
{
  "1450145400": {
    "scenarioId": "365c6d0a-3430-457d-ab77-0be8e5524d08",
    "eventId": "fa7564c6-e41d-48c9-ae75-d791fba4050a",
    "nodeId": "1450145400",
    "connections": [
      {
        "from": "1450053408",
        "to": "1450053403",
        "fromLane": 0,
        "toLane": 0,
        "tl": "1450145400",
        "linkIndex": 0
      },
      {
        "from": "1450053408",
        "to": "1450053403",
        "fromLane": 1,
        "toLane": 1,
        "tl": "1450145400",
        "linkIndex": 1
      },
      {
        "from": "1450053408",
        "to": "1450339700",
        "fromLane": 1,
        "toLane": 0,
        "tl": "1450145400",
        "linkIndex": 2
      },
      {
        "from": "1450053408",
        "to": "1450053307",
        "fromLane": 1,
        "toLane": 1,
        "tl": "1450145400",
        "linkIndex": 3
      },
      {
        "from": "1450339800",
        "to": "1450053307",
        "fromLane": 0,
        "toLane": 0,
        "tl": "1450145400",
        "linkIndex": 4
      },
      {
        "from": "1450339800",
        "to": "1450053403",
        "fromLane": 1,
        "toLane": 1,
        "tl": "1450145400",
        "linkIndex": 5
      },
      {
        "from": "1450339800",
        "to": "1450339700",
        "fromLane": 1,
        "toLane": 0,
        "tl": "1450145400",
        "linkIndex": 6
      },
      {
        "from": "1450053304",
        "to": "1450339700",
        "fromLane": 0,
        "toLane": 0,
        "tl": "1450145400",
        "linkIndex": 7
      },
      {
        "from": "1450053304",
        "to": "1450053307",
        "fromLane": 0,
        "toLane": 0,
        "tl": "1450145400",
        "linkIndex": 8
      },
      {
        "from": "1450053304",
        "to": "1450053307",
        "fromLane": 1,
        "toLane": 1,
        "tl": "1450145400",
        "linkIndex": 9
      },
      {
        "from": "1450053304",
        "to": "1450053403",
        "fromLane": 1,
        "toLane": 1,
        "tl": "1450145400",
        "linkIndex": 10
      }
    ],
    "updatedAt": "2026-07-28T01:09:03.156Z"
  }
}
*/

import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import config from "~/cmd/config";
type Connection = {
  from: string;
  to: string;
  fromLane: number;
  toLane: number;
  tl?: string;
  linkIndex: number;
};

type ConnectionGroup = {
  nodeId: string;
  connections: Connection[];
};

function escapeXmlAttribute(value: string | number) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function toConnectionXml(connection: Connection) {
  const attributes = [
    ["from", connection.from],
    ["to", connection.to],
    ["fromLane", connection.fromLane],
    ["toLane", connection.toLane],
    ...(connection.tl ? [["tl", connection.tl] as const] : []),
    ["linkIndex", connection.linkIndex],
  ];

  return `  <connection ${attributes
    .map(([name, value]) => `${name}="${escapeXmlAttribute(value)}"`)
    .join(" ")}/>`;
}

export async function mergeConnections(scenarioId: string, outputPath: string) {
  const scenarioPath = join(config.scenarioPath, scenarioId);
  // const sourceDirectory = join(config.dataPath, "map_xml", "connections");
  const sourceDirectory = config.mapConnectionPathXml;
  // const outputPath = join(scenarioPath, "output", "connections.xml");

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
    throw new Error("connections 디렉터리에 XML 파일이 없습니다.");
  }

  const sourceXmls = await Promise.all(
    sourcePaths.map((sourcePath) => readFile(sourcePath, "utf8")),
  );
  const openingTag = sourceXmls[0].match(/<connections\b[^>]*>/i);

  if (openingTag?.index === undefined) {
    throw new Error("첫 번째 연결 XML에 <connections> 태그가 없습니다.");
  }

  const closingTag = "</connections>";
  const sourceContents = sourceXmls.map((xml, index) => {
    const opening = xml.match(/<connections\b[^>]*>/i);
    const closingTagIndex = xml.lastIndexOf(closingTag);

    if (
      opening?.index === undefined ||
      closingTagIndex === -1 ||
      closingTagIndex < opening.index + opening[0].length
    ) {
      throw new Error(
        `${sourcePaths[index]}에 올바른 <connections> 문서가 없습니다.`,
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
  const groups = (
    await Promise.all(
      eventDirectories.map(async (eventId) => {
        const connectionsPath = join(scenarioPath, eventId, "connections.json");
        console.log(eventId);
        try {
          const connectionsJson = await readFile(connectionsPath, "utf8");
          return Object.values(
            JSON.parse(connectionsJson) as Record<string, ConnectionGroup>,
          );
        } catch (error: any) {
          if (error.code === "ENOENT") return [];
          throw error;
        }
      }),
    )
  ).flat();
  const groupsByNodeId = new Map(groups.map((group) => [group.nodeId, group]));
  const nodeIds = new Set(groupsByNodeId.keys());
  const mergedConnections = [...groupsByNodeId.values()].flatMap(
    (group) => group.connections,
  );
  const retainedXml = sourceXml.replace(
    /^\s*<connection\b[^>]*\btl="([^"]*)"[^>]*\/>\s*$/gm,
    (connectionXml, tl: string) => (nodeIds.has(tl) ? "" : connectionXml),
  );
  const closingTagIndex = retainedXml.lastIndexOf(closingTag);

  if (closingTagIndex === -1) {
    throw new Error("connection.xml에 </connections> 태그가 없습니다.");
  }

  const prefix = retainedXml.slice(0, closingTagIndex).trimEnd();
  const outputXml = [
    prefix,
    ...mergedConnections.map(toConnectionXml),
    closingTag,
    "",
  ].join("\n");

  await mkdir(join(scenarioPath, "output"), { recursive: true });
  await writeFile(outputPath, outputXml, "utf8");
}
