// SALT 시뮬레이터용 XML 파일을 생성한다.
// 입력: node.geojson, TL-NODE-Mapping_20250828.csv
// 출력: node.xml
import path from "path";
import * as fs from "fs";

import { generateXML } from "./json_node_to_salt_xml";
import { parseTLNodeMapping } from "./utils";

import config from "./config";

function main() {
  const { tlNodeMappingFile } = config;

  const nodeInputFile = process.argv[2];
  const nodeOutput = process.argv[3];
  const nodeOutputFile = path.join(nodeOutput, "node.xml");
  // Check if input file exists
  if (!fs.existsSync(nodeInputFile)) {
    console.error(`오류: 입력 파일을 찾을 수 없습니다: ${nodeInputFile}`);
    process.exit(1);
  }

  // Check if input file has .geojson extension
  if (!nodeInputFile.endsWith(".geojson")) {
    console.error("오류: 입력 파일은 .geojson 확장자를 가져야 합니다.");
    process.exit(1);
  }

  try {
    const geoJsonContent = fs.readFileSync(nodeInputFile, "utf-8");
    const geoJsonData: any = JSON.parse(geoJsonContent);

    // Validate GeoJSON structure
    if (
      geoJsonData.type !== "FeatureCollection" ||
      !Array.isArray(geoJsonData.features)
    ) {
      console.error("오류: 올바른 GeoJSON FeatureCollection 형식이 아닙니다.");
      process.exit(1);
    }

    // Separate edge and node features
    // const edgeFeatures = geoJsonData.features.filter(isEdgeFeature);
    let features = geoJsonData.features;

    const tls = parseTLNodeMapping(tlNodeMappingFile);
    const tlm = tls.reduce((acc, cur) => {
      acc[cur.nodeId] = true;
      return acc;
    }, {});

    features = features.map((f: any) => {
      f.properties.IS_TL = tlm[f.properties.NODE_ID] ? true : false;
      return f;
    });

    // Generate output filename
    // const outputFile = inputFile.replace(/\.geojson$/i, ".xml");

    let xmlContent: string;
    let featureType: string;

    if (features.length > 0) {
      // Node file
      xmlContent = generateXML(features);
      featureType = "nodes";
    } else {
      console.error("오류: 처리할 수 있는 Edge 또는 Node feature가 없습니다.");
      process.exit(1);
    }

    fs.writeFileSync(nodeOutputFile, xmlContent, "utf-8");

    console.log(`변환 완료`);
    console.log(` - Input: ${nodeInputFile}`);
    console.log(` - Output: ${nodeOutputFile}`);
    console.log(`처리된 노드 ${features.length}개`);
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
