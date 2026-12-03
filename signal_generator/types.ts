import type { Connection } from "../connection_generator/types";

/** 단일 현시(Phase): 전체 connection 수만큼의 신호 문자 문자열 */
export interface SignalPhase {
  /** 각 connection의 신호 상태: 'G'(직진 녹색), 'g'(우회전 허용), 'r'(적색) */
  state: string;
}

/** 교차로 신호 생성 결과 */
export interface SignalResult {
  /** 해당 교차로의 진입 링크를 북쪽부터 시계방향으로 정렬한 순서 */
  incomingLinkOrder: string[];
  /** 현시 목록 (진입 링크 수 = 현시 수) */
  phases: SignalPhase[];
}

/**
 * 신호 생성에 필요한 connection 확장 타입
 * connection_generator가 생성한 Connection에 턴 타입 정보를 추가합니다.
 */
export interface ConnectionWithTurn extends Connection {
  /** 회전 방향 */
  turnType: "Right" | "Straight" | "Left" | "UTurn";
}
