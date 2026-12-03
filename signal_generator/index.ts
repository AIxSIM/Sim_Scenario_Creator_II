import type { Connection, GeoJson, GeoJsonFeature } from "../connection_generator/types";
import type { SignalResult, SignalPhase } from "./types";
import {
  calculateAngleDifference,
  getFlowInAngle,
  getFlowOutAngle,
  getClockwiseSortKey,
} from "../connection_generator/utils";

// ─────────────────────────────────────────────────
// 내부 유틸 함수
// ─────────────────────────────────────────────────

function getCoords(feature: GeoJsonFeature): number[][] {
  if (feature.geometry.type === "MultiLineString") {
    return feature.geometry.coordinates[0];
  }
  return feature.geometry.coordinates;
}

type TurnType = "Right" | "Straight" | "Left" | "UTurn";

function getTurnType(rawDiff: number): TurnType {
  if (Math.abs(rawDiff) > 150) return "UTurn";
  if (rawDiff >= -35 && rawDiff <= 35) return "Straight";
  if (rawDiff > 35) return "Left";
  return "Right";
}

// ─────────────────────────────────────────────────
// 현시 생성 헬퍼
// ─────────────────────────────────────────────────

/**
 * 단일 현시의 신호 문자열을 구성합니다.
 *
 * @param totalConnections  전체 connection 수 (문자열 길이)
 * @param activeSet         이 현시에서 신호를 받는 { linkIndex, turnType } 목록
 * @returns 'G' | 'g' | 'r' 로 구성된 길이 totalConnections의 문자열
 */
function buildPhaseState(
  totalConnections: number,
  activeSet: Array<{ linkIndex: number; turnType: TurnType }>,
): string {
  const chars = Array(totalConnections).fill("r");

  for (const { linkIndex, turnType } of activeSet) {
    if (linkIndex < 0 || linkIndex >= totalConnections) continue;
    switch (turnType) {
      case "Straight":
        chars[linkIndex] = "G";
        break;
      case "Left":
        // 좌회전 전용 현시에서는 대문자 G, 일반 현시에서는 r 유지
        chars[linkIndex] = "G";
        break;
      case "Right":
        // 우회전은 항상 허용(소문자 g)
        chars[linkIndex] = "g";
        break;
      case "UTurn":
        chars[linkIndex] = "G";
        break;
    }
  }

  return chars.join("");
}

// ─────────────────────────────────────────────────
// 신호 생성 메인 함수
// ─────────────────────────────────────────────────

/**
 * connections 배열과 GeoJSON 링크 데이터를 이용해 교차로 신호를 생성합니다.
 *
 * 현시 생성 규칙:
 *  - 진입 링크 수(N)가 현시 수를 결정합니다. (3거리=3현시, 4거리=4현시)
 *  - 각 현시는 북쪽부터 시계방향 순으로 진입 링크에 하나씩 대응합니다.
 *  - 해당 현시에서 활성 링크는: 직진(G), 우회전(g)을 받습니다.
 *  - 좌회전은 반대 방향 직진 현시와 겹치지 않도록 해당 링크와 반대쪽(180도) 링크가
 *    직진하는 현시에만 좌회전을 허용합니다.
 *  - 우회전(g)은 모든 현시에서 항상 허용됩니다.
 *
 * @param connections   connection_generator가 생성한 connections (linkIndex 포함)
 * @param linksGeoJson  GeoJSON 링크 데이터 (방향 판단에 필요)
 * @param nodeId        대상 교차로 노드 ID
 * @returns SignalResult (현시 순서 및 각 현시 신호 문자열)
 */
export function generateSignals(
  connections: Connection[],
  linksGeoJson: GeoJson,
  nodeId: string,
): SignalResult {
  const totalConnections = connections.length;

  if (totalConnections === 0) {
    return { incomingLinkOrder: [], phases: [] };
  }

  // ── 1. 진입 링크 목록 추출 (connection의 from 기준으로 unique) ──
  const links = linksGeoJson.features;

  // 진입 링크 Feature Map 구성
  const incomingLinkMap = new Map<string, GeoJsonFeature>();
  for (const l of links) {
    if (String(l.properties.T_NODE) === String(nodeId)) {
      incomingLinkMap.set(String(l.properties.LINK_ID), l);
    }
  }

  // 출력 링크 Feature Map 구성
  const outgoingLinkMap = new Map<string, GeoJsonFeature>();
  for (const l of links) {
    if (String(l.properties.F_NODE) === String(nodeId)) {
      outgoingLinkMap.set(String(l.properties.LINK_ID), l);
    }
  }

  // connections에 등장하는 실제 진입 링크 ID 목록 (순서 보존을 위해 Set 사용)
  const incomingLinkIds = Array.from(
    new Set(connections.map((c) => c.from)),
  );

  // ── 2. 진입 링크를 북쪽부터 시계방향 정렬 (connection_generator와 동일 기준) ──
  const sortedIncomingLinks = incomingLinkIds
    .map((id) => {
      const feature = incomingLinkMap.get(id);
      if (!feature) return null;
      return {
        id,
        sortKey: getClockwiseSortKey(getCoords(feature)),
        feature,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => a.sortKey - b.sortKey);

  const numPhases = sortedIncomingLinks.length; // 현시 수 = 진입 링크 수

  if (numPhases < 2) {
    // 진입 링크가 1개 이하면 신호 생성 불필요
    return { incomingLinkOrder: sortedIncomingLinks.map((l) => l.id), phases: [] };
  }

  // ── 3. 각 connection에 회전 방향(turnType) 결합 ──
  // connection의 from, fromLane -> to를 보고 turnType를 계산합니다.
  // linkIndex별 turnType 매핑을 만듭니다.
  const linkIndexToTurnType = new Map<number, TurnType>();

  for (const conn of connections) {
    if (conn.linkIndex === undefined) continue;

    const inFeature = incomingLinkMap.get(conn.from);
    const outFeature = outgoingLinkMap.get(conn.to);
    if (!inFeature || !outFeature) continue;

    const flowIn = getFlowInAngle(getCoords(inFeature));
    const flowOut = getFlowOutAngle(getCoords(outFeature));
    const rawDiff = calculateAngleDifference(flowIn, flowOut);
    const turnType = getTurnType(rawDiff);

    linkIndexToTurnType.set(conn.linkIndex, turnType);
  }

  // ── 4. 진입 링크별 소속 connection 목록 구성 ──
  // key: 진입 링크 ID, value: { linkIndex, turnType }[]
  const linkToConnections = new Map<
    string,
    Array<{ linkIndex: number; turnType: TurnType }>
  >();

  for (const conn of connections) {
    if (conn.linkIndex === undefined) continue;
    const turnType = linkIndexToTurnType.get(conn.linkIndex) ?? "Straight";
    if (!linkToConnections.has(conn.from)) {
      linkToConnections.set(conn.from, []);
    }
    linkToConnections.get(conn.from)!.push({
      linkIndex: conn.linkIndex,
      turnType,
    });
  }

  // ── 5. 현시별 활성 connection 결정 및 문자열 구성 ──
  const phases: SignalPhase[] = [];

  if (numPhases === 3) {
    /**
     * 3지 교차로 전략: 3현시
     * - 각 현시 i는 진입 링크 i에 대해 모든 방향(직진, 좌회전, 유턴) 허용
     * - 우회전은 모든 현시에서 항상 허용(g)
     */
    for (let phaseIdx = 0; phaseIdx < 3; phaseIdx++) {
      const activeSet: Array<{ linkIndex: number; turnType: TurnType }> = [];
      const primaryLink = sortedIncomingLinks[phaseIdx];

      // 활성 링크의 모든 connection 등록 (직진, 좌회전, 유턴 등)
      const primaryConns = linkToConnections.get(primaryLink.id) ?? [];
      for (const c of primaryConns) {
        activeSet.push(c);
      }

      // 우회전은 항상 허용 (비활성 링크의 우회전도 포함)
      for (const link of sortedIncomingLinks) {
        if (link.id === primaryLink.id) continue;
        const connsForLink = linkToConnections.get(link.id) ?? [];
        for (const c of connsForLink) {
          if (c.turnType === "Right") {
            activeSet.push(c);
          }
        }
      }
      phases.push({ state: buildPhaseState(totalConnections, activeSet) });
    }
  } else if (numPhases === 4) {
    /**
     * 4지 교차로 전략: 표준 4현시
     * - 현시 0: 링크 0 & 2 직진/우회전
     * - 현시 1: 링크 1 & 3 직진/우회전
     * - 현시 2: 링크 0 & 2 좌회전/우회전 (직진 금지)
     * - 현시 3: 링크 1 & 3 좌회전/우회전 (직진 금지)
     */
    const pairs = [
      [0, 2], // 남-북 또는 동-서 쌍
      [1, 3], // 남-북 또는 동-서 쌍
    ];

    // 1. 직진 현시 (0, 1)
    for (const pair of pairs) {
      const activeSet: Array<{ linkIndex: number; turnType: TurnType }> = [];
      for (const idx of pair) {
        const link = sortedIncomingLinks[idx];
        const conns = linkToConnections.get(link.id) ?? [];
        for (const c of conns) {
          if (c.turnType === "Straight" || c.turnType === "Right") {
            activeSet.push(c);
          }
        }
      }
      // 타 링크 우회전 상시 허용
      _addAlwaysRight(activeSet, sortedIncomingLinks, linkToConnections);
      phases.push({ state: buildPhaseState(totalConnections, activeSet) });
    }

    // 2. 좌회전 현시 (2, 3)
    for (const pair of pairs) {
      const activeSet: Array<{ linkIndex: number; turnType: TurnType }> = [];
      for (const idx of pair) {
        const link = sortedIncomingLinks[idx];
        const conns = linkToConnections.get(link.id) ?? [];
        for (const c of conns) {
          if (c.turnType === "Left" || c.turnType === "UTurn" || c.turnType === "Right") {
            activeSet.push(c);
          }
        }
      }
      _addAlwaysRight(activeSet, sortedIncomingLinks, linkToConnections);
      phases.push({ state: buildPhaseState(totalConnections, activeSet) });
    }
  } else {
    // 2지 또는 5지 이상의 기본 처리: 각 링크당 1현시
    for (let i = 0; i < numPhases; i++) {
      const activeSet: Array<{ linkIndex: number; turnType: TurnType }> = [];
      const link = sortedIncomingLinks[i];
      const conns = linkToConnections.get(link.id) ?? [];
      for (const c of conns) activeSet.push(c);
      _addAlwaysRight(activeSet, sortedIncomingLinks, linkToConnections);
      phases.push({ state: buildPhaseState(totalConnections, activeSet) });
    }
  }

  return {
    incomingLinkOrder: sortedIncomingLinks.map((l) => l.id),
    phases,
  };
}

/**
 * 모든 링크의 우회전 connection을 activeSet에 추가합니다 (중복 방지).
 */
function _addAlwaysRight(
  activeSet: Array<{ linkIndex: number; turnType: TurnType }>,
  sortedIncomingLinks: any[],
  linkToConnections: Map<string, any[]>,
) {
  for (const link of sortedIncomingLinks) {
    const conns = linkToConnections.get(link.id) ?? [];
    for (const c of conns) {
      if (c.turnType === "Right") {
        if (!activeSet.some((a) => a.linkIndex === c.linkIndex)) {
          activeSet.push(c);
        }
      }
    }
  }
}




/**
 * SignalResult를 signals.json에 저장하는 포맷으로 변환합니다.
 *
 * @param nodeId        교차로 노드 ID
 * @param signalResult  generateSignals 결과
 * @returns signals.json의 각 노드 항목 형식
 */
export function formatSignalRecord(
  nodeId: string,
  signalResult: SignalResult,
): {
  nodeId: string;
  phases: string[];
  updatedAt: string;
} {
  return {
    nodeId,
    phases: signalResult.phases.map((p) => p.state),
    updatedAt: new Date().toISOString(),
  };
}
