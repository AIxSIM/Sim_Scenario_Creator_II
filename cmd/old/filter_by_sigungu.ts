// import fs from "fs";
// import * as turf from "@turf/turf";
// // import { readGeoJSON } from "./generate_conn_tss";

// const sigungupath = "../volume/sigungu/area1.geojson";
// const signalsPath = "./ulsan.signal.csv";
// console.log("dong:", sigungupath);
// (async () => {
//   // const nodeGeoJSON: any = await readGeoJSON(sigungupath);
//   const nodeGeoJSON: any = { features: [] };
//   const features = nodeGeoJSON.features;
//   const targetShape = turf.polygon(features[0].geometry.coordinates);
//   const singals = parseTextFile(signalsPath);

//   const result = singals
//     .filter((r: any) => {
//       if (!r.latitude || !r.longitude) {
//         return;
//       }
//       const point = turf.point([r.longitude, r.latitude]);
//       return turf.booleanPointInPolygon(point, targetShape);
//     })
//     .map((v: any) => `${v.id},${v.name},${v.latitude},${v.longitude}`)
//     .join("\n");

//   fs.writeFileSync("./filtered.output2.csv", result);
// })();

// function parseTextFile(filePath: string) {
//   /**
//    * 텍스트 파일에서 세미콜론으로 구분된 데이터를 파싱하여 5개 값을 추출
//    */
//   try {
//     const fileContent = fs.readFileSync(filePath, "utf-8");
//     const lines = fileContent.split("\n");
//     const results: any[] = [];

//     lines.forEach((line) => {
//       line = line.trim();
//       if (line) {
//         // 빈 줄이 아닌 경우
//         // 세미콜론으로 분할
//         const parts = line.split(";");

//         if (parts.length >= 4) {
//           const extractedData = {
//             id: parts[0].replace(/"/g, ""),
//             name: parts[1].replace(/"/g, ""),
//             latitude: parseFloat(parts[2].replace(/"/g, "").replace(/,/g, "")),
//             longitude: parseFloat(parts[3].replace(/"/g, "").replace(/,/g, "")),
//             extra: parts[4] ? parts[4].replace(/"/g, "").replace(/,/g, "") : "",
//           };
//           results.push(extractedData);
//         }
//       }
//     });

//     return results;
//   } catch (error) {
//     if (error instanceof Error) {
//       console.error(`파일 읽기 오류: ${error.message}`);
//     } else {
//       console.log(String(error));
//     }
//     return [];
//   }
// }
