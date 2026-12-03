//    connection generator function
//    2024.09.23
//    beanpole

import { calcAngle, determineDirection2 } from "./geo.utils";
import type { EdgeFeature } from "./map.utils";

import { generate as handle3 } from "../connector/congen/way3";
import { generate as handle4 } from "../connector/congen/way4";
import { generate as handle5 } from "../connector/congen/way5";

/**
 * Generate connections between incoming edge and outgoing edges
 * 대상 엣지에 대한 나가는 엣지들에 대한 상대 각도를 계산하여 정렬하고
 * 이를 기반으로 좌회전, 직진, 우회전을 판단하여 연결을 생성한다.
 *
 * findMarker 는 엣지의 마커 위치를 찾는 함수 이다.
 * 이를 통해 붙어 있는 엣지들의 마커 위치를 찾아내어 각도를 계산한다.
 *
 */
function generateConnections(
  // node: maptalks.Geometry,
  nodeCoordinates: { x: number; y: number },
  incomingEdge: EdgeFeature,
  outgoingEdges: EdgeFeature[],
  findMarker: (linkId: string, lane: number) => maptalks.Geometry | undefined
) {
  const inEdgeMarker = findMarker(
    incomingEdge.properties.LINK_ID,
    0
  ) as maptalks.Marker;

  const inComingEdgeId = incomingEdge.properties.LINK_ID;

  const sourceEdgeCoordinates = inEdgeMarker
    ? inEdgeMarker.getCoordinates()
    : undefined;
  // const p1 = findMarker(incomingEdge.properties.LINK_ID, 0);

  // 들어오는 엣지와 중심 노드 사이의 각도
  // 나가는 엣지와의 각도 계산시 회전을 위한 기준 각도로 사용한다.
  const angleBetweenNodeAndInEdge = calcAngle(
    sourceEdgeCoordinates,
    // (node as maptalks.Marker).getCoordinates()
    nodeCoordinates
  );

  const outEdges = outgoingEdges.map((edge: EdgeFeature) => {
    const outEdgeMarker = findMarker(
      edge.properties.LINK_ID,
      0
    ) as maptalks.Marker;

    const angleBetweenInEdgeOutEdge = calcAngle(
      outEdgeMarker.getCoordinates(),
      inEdgeMarker.getCoordinates()
    );

    const direction = determineDirection2(
      inEdgeMarker.getCoordinates(),
      nodeCoordinates,
      outEdgeMarker.getCoordinates()
    );

    return {
      LINK_ID: edge.properties.LINK_ID,
      angle:
        (angleBetweenInEdgeOutEdge - angleBetweenNodeAndInEdge + 360) % 360,
      edge: edge,

      direction,
    };
  });

  // 유턴 -> 좌회전 -> 직진 -> 우회전 순으로 정렬
  outEdges.sort((a, b) => b.angle - a.angle);

  if (outEdges.length === 3) {
    return handle3(incomingEdge, outEdges);
  }
  if (outEdges.length === 4) {
    return handle4(incomingEdge, outEdges);
  }
  if (outEdges.length === 5) {
    return handle5(incomingEdge, outEdges);
  }
}

interface Connection {
  from: string;
  to: string;
  fromLane: number;
  toLane: number;
  label?: string;
  phases?: any[];
}

export { generateConnections };

export type { Connection };
