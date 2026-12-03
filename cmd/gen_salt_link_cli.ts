// SALT 시뮬레이터용 XML 을 생성한다.
// 입력: links.geojson
// 출력: links.xml
import path from "path";
import * as fs from "fs";

import { generateXML } from "./json_link_to_salt_xml_link";

import config from "./config";

function main() {
  // const { linkInputFile, linkOutputFile } = config;

  const linkInputFile = process.argv[2];
  const linkOutput = process.argv[3];
  const linkOutputFile = path.join(linkOutput, "edge.xml");
  // /home/modutech/Projects/synthetic-data-modeler-volume/data/links.original.geojson
  // /home/modutech/Projects/synthetic-data-modeler-volume/output/links.xml

  // Check if input file exists
  if (!fs.existsSync(linkInputFile)) {
    console.error(`오류: 입력 파일을 찾을 수 없습니다: ${linkInputFile}`);
    process.exit(1);
  }

  // Check if input file has .geojson extension
  if (!linkInputFile.endsWith(".geojson")) {
    console.error("오류: 입력 파일은 .geojson 확장자를 가져야 합니다.");
    process.exit(1);
  }

  try {
    const geoJsonContent = fs.readFileSync(linkInputFile, "utf-8");

    const geoJsonData: any = JSON.parse(geoJsonContent);

    // Validate GeoJSON structure
    if (
      geoJsonData.type !== "FeatureCollection" ||
      !Array.isArray(geoJsonData.features)
    ) {
      console.error("오류: 올바른 GeoJSON FeatureCollection 형식이 아닙니다.");
      process.exit(1);
    }

    // Generate XML
    const xmlContent = generateXML(geoJsonData);

    fs.writeFileSync(linkOutputFile, xmlContent, "utf-8");

    console.log(`변환 완료`);
    console.log(` - Input: ${linkInputFile}`);
    console.log(` - Output: ${linkOutputFile}`);
    console.log(`처리된 features: ${geoJsonData.features.length}개`);
  } catch (error) {
    if (error instanceof SyntaxError) {
      console.error("오류: GeoJSON 파일의 JSON 형식이 올바르지 않습니다.");
    } else {
      console.error(`오류: ${(error as Error).message}`);
    }
    process.exit(1);
  }
}
main();
