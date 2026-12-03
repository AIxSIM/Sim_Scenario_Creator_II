/**
 * Calculates the difference between outgoing and incoming angles.
 * Returns value in degrees between -180 and 180.
 * Positive means left turn, negative means right turn.
 */
export function calculateAngleDifference(flowInAngle: number, flowOutAngle: number): number {
  let diff = flowOutAngle - flowInAngle;
  // Normalize to -PI to PI
  diff = Math.atan2(Math.sin(diff), Math.cos(diff));
  // Convert to degrees
  return (diff * 180) / Math.PI;
}

export function getFlowInAngle(coords: number[][]): number {
  if (!coords || coords.length === 0) return 0;
  const end = coords[coords.length - 1];
  const prev = coords.length > 1 ? coords[coords.length - 2] : coords[0];
  if (!prev || (prev[0] === end[0] && prev[1] === end[1])) return 0;
  return Math.atan2(end[1] - prev[1], end[0] - prev[0]);
}

export function getFlowOutAngle(coords: number[][]): number {
  if (!coords || coords.length === 0) return 0;
  const start = coords[0];
  const next = coords.length > 1 ? coords[1] : coords[0];
  if (!next || (next[0] === start[0] && next[1] === start[1])) return 0;
  return Math.atan2(next[1] - start[1], next[0] - start[0]);
}

/**
 * 대상 노드 기준으로 링크가 어느 방향(북, 남, 동, 서)에서 진입하는지 판단하기 위한 각도를 계산합니다.
 * 지도 상에서 북쪽(Y 전면)을 0도로 하고 시계 방향으로 증가하는 지리적 방위각(Azimuth)을 도출합니다.
 */
export function getOriginPositionAngle(coords: number[][]): number {
  if (!coords || coords.length === 0) return 0;
  const end = coords[coords.length - 1]; // Node 위치
  const prev = coords.length > 1 ? coords[coords.length - 2] : coords[0]; // Origin 방향 (링크 반대편)

  // dx(경도 차이), dy(위도 차이)
  const dx = prev[0] - end[0];
  const dy = prev[1] - end[1];

  // atan2(x, y)를 사용하면 북쪽(y+)이 0도, 시계방향으로 증가하는 라디안이 반환됨
  let angle = Math.atan2(dx, dy) * (180 / Math.PI);
  
  if (angle < 0) angle += 360;
  return angle; // 0 (North), 90 (East), 180 (South), 270 (West)
}

/**
 * 북쪽 진입 링크를 최우선으로 시계방향(North -> East -> South -> West)으로 정렬하기 위한 Sorting Key를 반환합니다.
 */
export function getClockwiseSortKey(coords: number[][]): number {
  const angle = getOriginPositionAngle(coords); 
  // 360도 경계가 북쪽(0도)에 있어서 약간 서쪽으로 치우친 북쪽 링크(예: 350도)가 맨 뒤로 정렬되는 것을 방지합니다.
  // 315도(북서쪽)를 0으로 만들어 정렬 기준을 북서쪽에서부터 북, 동, 남, 서 방향으로 평가하도록 보정합니다.
  return (angle + 45) % 360;
}
