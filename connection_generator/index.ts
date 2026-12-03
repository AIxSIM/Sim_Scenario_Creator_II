import type { Connection, GeoJson, GeoJsonFeature } from "./types";
import {
  calculateAngleDifference,
  getFlowInAngle,
  getFlowOutAngle,
  getClockwiseSortKey,
} from "./utils";

function getCoords(feature: GeoJsonFeature): number[][] {
  if (feature.geometry.type === "MultiLineString") {
    return feature.geometry.coordinates[0];
  }
  return feature.geometry.coordinates;
}

type TurnType = "Left" | "Straight" | "Right" | "UTurn";

function getTurnType(rawDiff: number): TurnType {
  if (Math.abs(rawDiff) > 150) return "UTurn";
  if (rawDiff >= -35 && rawDiff <= 35) return "Straight";
  if (rawDiff > 35) return "Left";
  return "Right";
}

function getTurnOrder(turnType: TurnType): number {
  switch (turnType) {
    case "Right":
      return 1;
    case "Straight":
      return 2;
    case "Left":
      return 3;
    case "UTurn":
      return 4;
    default:
      return 5;
  }
}

export function generateConnections(
  nodeId: string,
  linksFeatureCollection: GeoJson,
): Connection[] {
  const links = linksFeatureCollection.features;
  const incomingLinksMap = new Map<string, GeoJsonFeature>();
  const outgoingLinksMap = new Map<string, GeoJsonFeature>();

  for (const l of links) {
    const linkId = String(l.properties.LINK_ID);
    if (String(l.properties.T_NODE) === String(nodeId)) {
      incomingLinksMap.set(linkId, l);
    }
    if (String(l.properties.F_NODE) === String(nodeId)) {
      outgoingLinksMap.set(linkId, l);
    }
  }

  const incomingLinks = Array.from(incomingLinksMap.values());
  const outgoingLinks = Array.from(outgoingLinksMap.values());

  const connections: Connection[] = [];
  const isIntersection = incomingLinks.length + outgoingLinks.length >= 3;

  const clockwiseIncomingData = incomingLinks.map((link) => ({
    link,
    sortKey: getClockwiseSortKey(getCoords(link)),
  }));
  clockwiseIncomingData.sort((a, b) => a.sortKey - b.sortKey);

  /**
   * 커넥션에 고유한 linkIndex를 부여하기 위한 전역 인덱스입니다.
   * 규칙: 북쪽 진입 링크부터 시계 방향 순서로 진입하고,
   * 링크 내에서는 0번 차선부터 우선적으로, 동일 차선 내에선 우/직/좌회전 순으로 커넥션을 생성하며 증가합니다.
   */
  let currentLinkIndex = 0;

  clockwiseIncomingData.forEach((inData) => {
    const inLink = inData.link;
    const fromId = String(inLink.properties.LINK_ID);
    const inLanesProp = parseInt(inLink.properties.LANES || "1", 10);
    const actualInLanes =
      isNaN(inLanesProp) || inLanesProp < 1 ? 1 : inLanesProp;
    const flowInAngle = getFlowInAngle(getCoords(inLink));

    const linkConnections: {
      from: string;
      to: string;
      fromLane: number;
      toLane: number;
      turnOrder: number;
    }[] = [];

    const outCandidates = outgoingLinks.map((outLink) => {
      const flowOutAngle = getFlowOutAngle(getCoords(outLink));
      const rawDiff = calculateAngleDifference(flowInAngle, flowOutAngle);
      const turnType = getTurnType(rawDiff);
      const outLanesProp = parseInt(outLink.properties.LANES || "1", 10);
      const actualOutLanes =
        isNaN(outLanesProp) || outLanesProp < 1 ? 1 : outLanesProp;
      return { link: outLink, rawDiff, turnType, actualOutLanes };
    });

    const roles = Array.from({ length: actualInLanes }, (_, i) => ({
      R: actualInLanes === 1 || i === 0,
      S: true,
      L: actualInLanes === 1 || i === actualInLanes - 1,
    }));

    if (isIntersection) {
      const straightOuts = outCandidates.filter(
        (c) => c.turnType === "Straight",
      );
      const hasRight = outCandidates.some((c) => c.turnType === "Right");
      const hasLeft = outCandidates.some(
        (c) => c.turnType === "Left" || c.turnType === "UTurn",
      );

      const sumStraightLanes = straightOuts.reduce(
        (sum, c) => sum + c.actualOutLanes,
        0,
      );

      if (straightOuts.length > 0) {
        let delta = actualInLanes - sumStraightLanes;
        if (delta > 0) {
          const assignSequence: ("R" | "L")[] = [];
          if (delta === 1) assignSequence.push("R");
          else if (delta === 2) assignSequence.push("L", "R");
          else {
            for (let i = 0; i < delta; i++) {
              assignSequence.push(i % 2 === 0 ? "R" : "L");
            }
          }

          let rPointer = 0;
          let lPointer = actualInLanes - 1;
          for (const action of assignSequence) {
            if (
              action === "R" &&
              hasRight &&
              rPointer < actualInLanes &&
              roles[rPointer].S
            ) {
              roles[rPointer].S = false;
              roles[rPointer].L = false;
              roles[rPointer].R = true;
              rPointer++;
            }
            if (
              action === "L" &&
              hasLeft &&
              lPointer >= 0 &&
              roles[lPointer].S
            ) {
              roles[lPointer].S = false;
              roles[lPointer].R = false;
              roles[lPointer].L = true;
              lPointer--;
            }
          }
        }
      } else {
        if (hasLeft && hasRight) {
          const mid = Math.floor(actualInLanes / 2);
          for (let i = 0; i < actualInLanes; i++) {
            roles[i].S = false;
            if (i < mid) roles[i].L = false;
            else roles[i].R = false;
          }
        } else if (hasLeft) {
          roles.forEach((r) => {
            r.S = false;
            r.R = false;
          });
        } else if (hasRight) {
          roles.forEach((r) => {
            r.S = false;
            r.L = false;
          });
        }
      }
    }

    for (const outDir of outCandidates) {
      const toId = String(outDir.link.properties.LINK_ID);
      const K = outDir.actualOutLanes;
      const sourceLanes: number[] = [];

      for (let i = 0; i < actualInLanes; i++) {
        if (outDir.turnType === "Left" && roles[i].L) sourceLanes.push(i);
        if (outDir.turnType === "Right" && roles[i].R) sourceLanes.push(i);
        if (outDir.turnType === "Straight" && roles[i].S) sourceLanes.push(i);
        if (outDir.turnType === "UTurn" && i === actualInLanes - 1)
          sourceLanes.push(i);
      }

      if (sourceLanes.length === 0) {
        if (outDir.turnType === "Left" || outDir.turnType === "UTurn")
          sourceLanes.push(actualInLanes - 1);
        else if (outDir.turnType === "Right") sourceLanes.push(0);
        else sourceLanes.push(Math.floor(actualInLanes / 2));
      }

      const mappedConnections: { fromLane: number; toLane: number }[] = [];
      const targetLanesFilled = new Set<number>();

      if (outDir.turnType === "Straight") {
        const unmappedSources: number[] = [];
        for (const s of sourceLanes) {
          if (s < K) {
            mappedConnections.push({ fromLane: s, toLane: s });
            targetLanesFilled.add(s);
          } else {
            unmappedSources.push(s);
          }
        }

        for (const unmapS of unmappedSources) {
          mappedConnections.push({ fromLane: unmapS, toLane: K - 1 });
        }

        const missingTargets: number[] = [];
        for (let i = 0; i < K; i++) {
          if (!targetLanesFilled.has(i)) missingTargets.push(i);
        }
        missingTargets.sort((a, b) => b - a);

        for (const t of missingTargets) {
          let src = sourceLanes.find((s) => s === t + 1);
          if (src !== undefined) {
            mappedConnections.push({ fromLane: src, toLane: t });
          } else {
            let bestSrc = sourceLanes[sourceLanes.length - 1];
            if (bestSrc !== undefined) {
              mappedConnections.push({ fromLane: bestSrc, toLane: t });
            }
          }
        }
      } else {
        const T = sourceLanes.length;
        for (let i = 0; i < T; i++) {
          let relFrom = 0;
          if (T > 1) relFrom = i / (T - 1);

          let toLane: number;
          if (outDir.turnType === "Left" || outDir.turnType === "UTurn") {
            toLane = Math.round(relFrom * (K - 1));
            if (T === 1) toLane = K - 1;
          } else {
            toLane = Math.round(relFrom * (K - 1));
            if (T === 1) toLane = 0;
          }

          mappedConnections.push({ fromLane: sourceLanes[i], toLane });
        }
      }

      mappedConnections.forEach((mc) => {
        linkConnections.push({
          from: fromId,
          to: toId,
          fromLane: mc.fromLane,
          toLane: mc.toLane,
          turnOrder: getTurnOrder(outDir.turnType),
        });
      });
    }

    // 생성된 해당 링크의 커넥션들을 규칙에 맞게 정렬
    // 0번 차선부터 오름차순 정렬 완료 후, 우회전 -> 직진 -> 좌회전 -> 유턴 순 정렬
    linkConnections.sort((a, b) => {
      if (a.fromLane !== b.fromLane) {
        return a.fromLane - b.fromLane;
      }
      return a.turnOrder - b.turnOrder;
    });

    linkConnections.forEach((lc) => {
      connections.push({
        from: lc.from,
        to: lc.to,
        fromLane: lc.fromLane,
        toLane: lc.toLane,
        linkIndex: currentLinkIndex++,
      });
    });
  });

  return connections;
}
