/**
 * 시간 문자열을 6자리 숫자 형태(HHMMSS)로 변환
 * @param timeStr - "09", "09:00", "09:00:00" 형태의 시간 문자열
 * @returns "090000" 형태의 6자리 문자열
 */
export function normalizeTime(timeStr: string): string {
  // 콜론 제거
  const cleaned = timeStr.replace(/:/g, "");

  // 6자리가 될 때까지 뒤에 0 추가
  return cleaned.padEnd(6, "0");
}
