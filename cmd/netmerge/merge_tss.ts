/**

기능: 원본 tss.xml 파일과 수정하거나 추가된 목록을 tss.json 으로 읽어서 수정된 nodeId 를 가진 connection 목록은 업데이트 하고 추가된 tss 목록은 추가한 후 새로운 tss.xml 을 생성한다.
입력1: 원본 XML: volume/data/map_xml/tsss 디렉터리의 모든 XML 파일
입력2: 수정되거나 추가된 connection 목록: volume/scenarios/{scenarioId}/{eventId}/tss.json
출력: volume/scenarios/{scenarioId}/output/tss.xml


// scenarioId를 입력 받으면 하위 이벤트 디렉터리의 tss.json을 모두 읽고
// 수정된 nodeId의 tss를 원본에서 삭제한 후 병합 결과를 추가한다.
// tss.xml 파일에서 tss.json 의 nodeId 에 해당하는 connection 들을 삭제하고 tss.json의 내용을 기반으로 tss 을 추가한다.
// 새로 만들어진 내용은 출력으로 저장한다.

connection.xml 포맷
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<trafficSignalSystem>
    <trafficSignal nodeID="1380070901" crossName="삼성파트너스">
        <schedule id="0" offset="0">
            <phase state="GGGGGGGrrrrrrrrrr" duration="25" />
            <phase state="rrrrrrrGGGGGrrrrr" duration="25" />
            <phase state="rrrrrrrrrrrrGGGGG" duration="25" />
        </schedule>
    </trafficSignal>
    <trafficSignal nodeID="1380027400" crossName="왕자맨션">
        <schedule id="0" offset="0">
            <phase state="gGGgrrrrrrr" duration="25" />
            <phase state="grrgGGGrrrr" duration="25" />
            <phase state="grrgrrrGGGG" duration="25" />
        </schedule>
    </trafficSignal>
</trafficSignalSystem>
tss.json 포맷
{
  "1450145400": {
    "projectId": "365c6d0a-3430-457d-ab77-0be8e5524d08",
    "scenarioId": "365c6d0a-3430-457d-ab77-0be8e5524d08",
    "eventId": "fa7564c6-e41d-48c9-ae75-d791fba4050a",
    "nodeId": "1450145400",
    "crossName": "임랑교차로",
    "phases": [
      {
        "state": "GGgrrgrrrr",
        "offset": 0,
        "duration": 90
      },
      {
        "state": "rrgGGgrrrr",
        "offset": 0,
        "duration": 90
      },
      {
        "state": "rrgrrgGGGr",
        "offset": 0,
        "duration": 90
      }
    ],
    "updatedAt": "2026-07-28T01:38:58.940Z"
  }
}
*/

import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import config from "~/cmd/config";
type Phase = {
  state: string;
  offset: number;
  duration: number;
};

type TrafficSignal = {
  nodeId: string;
  crossName: string;
  phases: Phase[];
};

function escapeXmlAttribute(value: string | number) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function toTrafficSignalXml(signal: TrafficSignal) {
  const offset = signal.phases[0]?.offset ?? 0;
  const phases = signal.phases
    .map(
      (phase) =>
        `            <phase state="${escapeXmlAttribute(phase.state)}" duration="${escapeXmlAttribute(phase.duration)}" />`,
    )
    .join("\n");

  return [
    `    <trafficSignal nodeID="${escapeXmlAttribute(signal.nodeId)}" crossName="${escapeXmlAttribute(signal.crossName)}">`,
    `        <schedule id="0" offset="${escapeXmlAttribute(offset)}">`,
    phases,
    "        </schedule>",
    "    </trafficSignal>",
  ].join("\n");
}

export async function mergeTss(
  scenarioId: string,
  outputPath: string,
  nodeIds: string[],
) {
  const scenarioPath = join(config.scenarioPath, scenarioId);
  // const sourceDirectory = join(config.dataPath, "map_xml", "tsss");
  const sourceDirectory = config.mapTssPathXml;
  // const outputPath = join(scenarioPath, "output", "tss.xml");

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
    throw new Error("tsss 디렉터리에 XML 파일이 없습니다.");
  }

  const sourceXmls = await Promise.all(
    sourcePaths.map((sourcePath) => readFile(sourcePath, "utf8")),
  );
  const openingTag = sourceXmls[0].match(/<trafficSignalSystem\b[^>]*>/i);

  if (openingTag?.index === undefined) {
    throw new Error("첫 번째 TSS XML에 <trafficSignalSystem> 태그가 없습니다.");
  }

  const closingTag = "</trafficSignalSystem>";
  const sourceContents = sourceXmls.map((xml, index) => {
    const opening = xml.match(/<trafficSignalSystem\b[^>]*>/i);
    const closingTagIndex = xml.lastIndexOf(closingTag);

    if (
      opening?.index === undefined ||
      closingTagIndex === -1 ||
      closingTagIndex < opening.index + opening[0].length
    ) {
      throw new Error(
        `${sourcePaths[index]}에 올바른 <trafficSignalSystem> 문서가 없습니다.`,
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
  const signals = (
    await Promise.all(
      eventDirectories.map(async (eventId) => {
        const tssPath = join(scenarioPath, eventId, "tss.json");

        try {
          const tssJson = await readFile(tssPath, "utf8");
          return Object.values(
            JSON.parse(tssJson) as Record<string, TrafficSignal>,
          );
        } catch (error: any) {
          if (error.code === "ENOENT") return [];
          throw error;
        }
      }),
    )
  ).flat();
  const signalsByNodeId = new Map(
    signals.map((signal) => [signal.nodeId, signal]),
  );
  const updatedNodeIds = new Set(signalsByNodeId.keys());
  const matchesNode = (nodeId: string) =>
    nodeIds.some((id) => id && nodeId.startsWith(id));
  const retainedXml = sourceXml.replace(
    /<trafficSignal\b([^>]*?)(?:\/>|>[\s\S]*?<\/trafficSignal\s*>)/g,
    (trafficSignalXml, attributes: string) => {
      const nodeId = attributes.match(/\bnodeID="([^"]*)"/)?.[1];
      return !nodeId || updatedNodeIds.has(nodeId) || !matchesNode(nodeId)
        ? ""
        : trafficSignalXml;
    },
  );
  const closingTagIndex = retainedXml.lastIndexOf(closingTag);

  if (closingTagIndex === -1) {
    throw new Error("tss.xml에 </trafficSignalSystem> 태그가 없습니다.");
  }

  const prefix = retainedXml.slice(0, closingTagIndex).trimEnd();
  const outputXml = [
    prefix,
    ...[...signalsByNodeId.values()]
      .filter((signal) => matchesNode(signal.nodeId))
      .map(toTrafficSignalXml),
    closingTag,
    "",
  ].join("\n");

  await mkdir(join(scenarioPath, "output"), { recursive: true });
  await writeFile(outputPath, outputXml, "utf8");
}
