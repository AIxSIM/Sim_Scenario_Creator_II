import * as fs from "fs";
import * as path from "path";
import { generateConnections } from "./index";
import { generateSignals, formatSignalRecord } from "../signal_generator/index";
import type { GeoJson } from "./types";

// ─────────────────────────────────────────────────
// 단일 노드에 대해 connection + signal 생성 후 출력
// ─────────────────────────────────────────────────
function runNodeTest(nodeId: string, linksData: GeoJson): void {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`Node ID: ${nodeId}`);
  console.log("=".repeat(60));

  // 1) Connection 생성
  const connections = generateConnections(nodeId, linksData);
  console.log(`\n[Connections] (총 ${connections.length}개)`);
  console.log(JSON.stringify(connections, null, 2));

  if (connections.length === 0) {
    console.log("  → connections가 없어 신호 생성을 건너뜁니다.");
    return;
  }

  // 2) Signal 생성
  const signalResult = generateSignals(connections, linksData, nodeId);
  const record = formatSignalRecord(nodeId, signalResult);

  console.log(`\n[Signal] (${signalResult.phases.length}현시)`);
  console.log(
    "  진입 링크 순서 (북→시계방향):",
    signalResult.incomingLinkOrder,
  );
  console.log("  phases:");
  record.phases.forEach((phase, i) => {
    console.log(`    현시 ${i + 1}: "${phase}"`);
  });
}

// ─────────────────────────────────────────────────
// 메인 테스트 진입점
// ─────────────────────────────────────────────────
function test() {
  const dataPath = path.join(process.cwd(), "volume/data");
  const linksPath = path.join(dataPath, "links.original.geojson");
  const nodesPath = path.join(dataPath, "nodes.original.geojson");

  if (!fs.existsSync(linksPath) || !fs.existsSync(nodesPath)) {
    console.error("Data files not found!");
    return;
  }

  const linksData: GeoJson = JSON.parse(fs.readFileSync(linksPath, "utf-8"));
  const nodesData: GeoJson = JSON.parse(fs.readFileSync(nodesPath, "utf-8"));

  // 명령줄 인자에서 nodeId 추출 (예: npx tsx connection_generator/test.ts 1380070901)
  const argNodeId = process.argv[2];

  if (argNodeId) {
    runNodeTest(argNodeId, linksData);
    return;
  }

  // 링크 개수 기준으로 가장 교차로가 복잡한 노드 탐색
  const nodeLinkCounts = new Map<string, number>();
  linksData.features.forEach((f) => {
    const fn = String(f.properties.F_NODE);
    const tn = String(f.properties.T_NODE);
    nodeLinkCounts.set(fn, (nodeLinkCounts.get(fn) || 0) + 1);
    nodeLinkCounts.set(tn, (nodeLinkCounts.get(tn) || 0) + 1);
  });

  // 3거리(degree=3) 예제 노드와 4거리(degree>=4) 예제 노드를 각각 하나씩 선택
  let bestThreeWayId = "";
  let bestFourWayId = "";
  let maxThree = 0;
  let maxFour = 0;

  for (const [id, count] of nodeLinkCounts.entries()) {
    if (count === 3 && count > maxThree) {
      maxThree = count;
      bestThreeWayId = id;
    }
    if (count >= 4 && count > maxFour) {
      maxFour = count;
      bestFourWayId = id;
    }
  }

  // 첫 번째 노드 테스트 (기본)
  const firstNodeId = String(nodesData.features[0].properties.NODE_ID);
  runNodeTest(firstNodeId, linksData);

  // 3거리 교차로 테스트
  if (bestThreeWayId) {
    console.log(`\n>>> 3거리 교차로 예제 (Degree: ${maxThree})`);
    runNodeTest(bestThreeWayId, linksData);
  }

  // 4거리 이상 복잡한 교차로 테스트
  if (bestFourWayId) {
    console.log(`\n>>> 4거리 이상 복잡한 교차로 예제 (Degree: ${maxFour})`);
    runNodeTest(bestFourWayId, linksData);
  }
}

test();
