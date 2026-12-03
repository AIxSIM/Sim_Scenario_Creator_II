/**
 * 이벤트 데이터를 기반으로 XML 문자열을 생성합니다.
 *
 * @param id 이벤트 ID
 * @param begin 이벤트 시작 시간 (초)
 * @param end 이벤트 종료 시간 (초)
 * @param edges evacuation_area 및 restrict_points에 사용될 edge ID 배열
 * @returns 생성된 XML 문자열
 */
export function generateEventXml(events: any[]): string {
  const element = events.map((event) => {
    const { id, begin, end, evacuationEdges = [], restrictEdges = [] } = event;

    return `    <event id="${id}" begin="${begin}" end="${end}">
        <evacuation_area edges="${evacuationEdges.join(" ")}"/>
        <restrict_points edges="${restrictEdges.join(" ")}"/>
    </event>`;
  });

  // 템플릿 리터럴을 사용하여 XML 구조를 만듭니다.
  const xmlString = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<events>
${element.join("\n")}
</events>`;

  return xmlString;
}

export function convertDateTimeToSeconds(dateTime: string): number {
  try {
    // 1. 'T'를 기준으로 날짜와 시간을 분리합니다.
    // "2025-10-20T13:00" -> ["2025-10-20", "13:00"]
    const timePart = dateTime.split("T")[1];

    // 2. ':'를 기준으로 시(hour)와 분(minute)을 분리합니다.
    // "13:00" -> ["13", "00"]
    const [hoursStr, minutesStr] = timePart.split(":");

    // 3. 문자열을 숫자로 변환합니다.
    const hours = parseInt(hoursStr, 10);
    const minutes = parseInt(minutesStr, 10);

    // 4. 숫자로 변환되지 않은 경우 에러를 발생시킵니다.
    if (isNaN(hours) || isNaN(minutes)) {
      throw new Error("Invalid time format");
    }

    // 5. 총 초를 계산합니다: (시간 * 3600) + (분 * 60)
    const totalSeconds = hours * 3600 + minutes * 60;

    return totalSeconds;
  } catch (error) {
    console.error("날짜-시간 변환 중 오류 발생:", error);
    // 잘못된 형식이 들어온 경우 0 또는 다른 기본값을 반환할 수 있습니다.
    return 0;
  }
}

/**
 * 문자열 콘텐츠를 파일로 다운로드하는 함수
 * @param {string} content - 파일에 쓸 내용
 * @param {string} filename - 저장될 파일 이름
 * @param {string} contentType - 파일의 MIME 타입 (예: 'text/plain', 'application/xml')
 */
export function downloadFile(
  content: any,
  filename: string,
  contentType: string
) {
  // 1. Blob 객체 생성
  // Blob은 파일과 같은 불변의 원시 데이터 객체입니다.
  const blob = new Blob([content], {
    type: contentType || "application/octet-stream",
  });

  // 2. Blob URL 생성
  // 생성된 Blob 객체를 가리키는 임시 URL을 만듭니다.
  const url = URL.createObjectURL(blob);

  // 3. <a> 태그를 동적으로 생성
  const a = document.createElement("a");
  a.href = url;
  a.download = filename; // download 속성은 파일 다운로드를 강제합니다.

  // 4. <a> 태그를 DOM에 추가하고 클릭 이벤트를 발생시켜 다운로드 실행
  document.body.appendChild(a);
  a.click();

  // 5. 다운로드 후 생성된 요소와 URL 정리 (메모리 누수 방지)
  setTimeout(() => {
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }, 0);
}
