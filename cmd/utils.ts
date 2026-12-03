import fs from "fs";

function parseTLNodeMapping(filePath: string) {
  /**
   * 텍스트 파일에서 세미콜론으로 구분된 데이터를 파싱하여 5개 값을 추출
   */
  try {
    const fileContent = fs.readFileSync(filePath, "utf-8");
    const lines = fileContent.split("\n");
    const results: any[] = [];

    lines.slice(1).forEach((line) => {
      line = line.trim();
      if (line) {
        // 빈 줄이 아닌 경우
        // 세미콜론으로 분할
        const parts = line.split(",");

        if (parts.length >= 3) {
          const extractedData = {
            tlId: parts[0].replace(/"/g, ""),
            tlName: parts[1].replace(/"/g, ""),
            nodeId: parts[2].replace(/"/g, ""),
          };
          results.push(extractedData);
        }
      }
    });

    return results;
  } catch (error) {
    if (error instanceof Error) {
      console.error(`파일 읽기 오류: ${error.message}`);
    } else {
      console.log(String(error));
    }
    return [];
  }
}

export { parseTLNodeMapping };
