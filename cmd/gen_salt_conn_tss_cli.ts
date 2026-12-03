// SALT 시뮬레이터용 connection.xml, tss.xml 파일을 생성한다.
// 입력: links.geojson, node.geojson, TL-NODE-Mapping_20250828.csv
// 출력: connection.xml, tss.xml

import * as fs from "fs";
import path from "path";
import { generateConnections } from "../connection_generator/index";
import { generateSignals } from "../signal_generator/index";
import type { GeoJson, Connection } from "../connection_generator/types";
import { parseTLNodeMapping } from "./utils";

import config from "./config";

const {
  linkInputFile,
  nodeInputFile,
  tlNodeMappingFile,
  connOutputFile,
  tssOutputFile,
} = config;

/**
 * GeoJSON 파일을 읽어온다.
 */
async function readGeoJSON(path: string): Promise<GeoJson | null> {
  try {
    const data = await fs.promises.readFile(path, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error(`Error reading ${path}:`, error);
    return null;
  }
}

/**
 * XML 데이터를 파일로 저장한다.
 */
async function writeXml(path: string, data: string): Promise<void> {
  try {
    await fs.promises.writeFile(path, data, "utf-8");
    console.log(`XML data successfully written to ${path}`);
  } catch (error) {
    console.error(`Error writing XML to ${path}:`, error);
  }
}

/**
 * 커넥션 데이터를 SALT XML 포맷으로 변환한다.
 */
function toSaltConnectionXml(allConnections: (Connection & { tl?: string })[]) {
  const lines = [
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`,
    `<connections>`,
  ];

  allConnections.forEach(({ from, to, fromLane, toLane, tl, linkIndex }) => {
    const tlAttr = tl ? ` tl="${tl}"` : "";
    const line = `  <connection from="${from}" to="${to}" fromLane="${fromLane}" toLane="${toLane}"${tlAttr} linkIndex="${linkIndex}"/>`;
    lines.push(line);
  });

  lines.push(`</connections>`);
  return lines.join("\n");
}

/**
 * 신호 데이터를 SALT XML 포맷으로 변환한다.
 */
function toSaltTssXml(signals: any[]) {
  const lines = [
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`,
    `<trafficSignalSystem>`,
  ];

  signals.forEach((signal) => {
    const { nodeId, nodeName, phases } = signal;
    lines.push(
      `    <trafficSignal nodeID="${nodeId}" crossName="${nodeName || nodeId}">`,
    );
    lines.push(`        <schedule id="0" offset="0">`);

    phases.forEach((p: any) => {
      // 기본 지속 시간 25초 설정
      lines.push(`            <phase state="${p.state}" duration="25" />`);
    });

    lines.push(`        </schedule>`);
    lines.push(`    </trafficSignal>`);
  });

  lines.push(`</trafficSignalSystem>`);
  return lines.join("\n");
}

async function run() {
  console.log("Starting full connection and signal generation...");

  const nodeInputFile = process.argv[2];
  const linkInputFile = process.argv[3];

  const outputDir = process.argv[4];

  const nodeGeoJson = await readGeoJSON(nodeInputFile);
  const linkGeoJson = await readGeoJSON(linkInputFile);

  if (!nodeGeoJson || !linkGeoJson) {
    console.error("Failed to load required GeoJSON files.");
    return;
  }

  const allConnections: (Connection & { tl?: string })[] = [];
  const allSignals: any[] = [];

  const tls = parseTLNodeMapping(tlNodeMappingFile);
  const tlm = tls.reduce((acc: any, cur: any) => {
    acc[cur.nodeId] = true;
    return acc;
  }, {});

  // 교차로 노드를 순회하며 데이터 생성
  for (const node of nodeGeoJson.features) {
    const nodeId = String(node.properties.NODE_ID);
    const nodeName = node.properties.NODE_NAME || "";

    // 1. Connection 생성
    const connections = generateConnections(nodeId, linkGeoJson);
    if (connections.length === 0) continue;

    // tl 식별자로 nodeId를 사용 (tlm에 있는 경우에만)
    const taggedConnections = connections.map((c) => ({
      ...c,
      tl: tlm[nodeId] ? nodeId : undefined,
    }));
    allConnections.push(...taggedConnections);

    // 2. Signal 생성
    const signalResult = generateSignals(connections, linkGeoJson, nodeId);
    if (signalResult.phases.length > 0) {
      allSignals.push({
        nodeId,
        nodeName,
        phases: signalResult.phases,
      });
    }
  }

  console.log(`커넥션이 생성 되었음 - ${allConnections.length} 개`);
  console.log(`신호가 생성 되었음 - ${allSignals.length} 개 교차로 대상`);

  // 3. XML 파일 생성
  const connXml = toSaltConnectionXml(allConnections);
  const tssXml = toSaltTssXml(allSignals);

  // await writeXml(connOutputFile, connXml);
  // await writeXml(tssOutputFile, tssXml);
  await writeXml(path.join(outputDir, "connections.xml"), connXml);
  await writeXml(path.join(outputDir, "tss.xml"), tssXml);

  console.log("모든 교차로에 대한 커넥션 및 신호가 생성 되었습니다.");
}

run().catch(console.error);
