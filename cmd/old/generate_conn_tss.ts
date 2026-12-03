// import * as fs from "fs";
// import * as path from "path";

// import { exportEdges, exportNodes } from "../../connector/export";

// import { generate } from "../../connector/generate_v2";

// interface GeoJSON {
//   type: string;
//   features: Array<{
//     type: string;
//     geometry: {
//       type: string;
//       coordinates: number[] | number[][] | number[][][];
//     };
//     properties: Record<string, any>;
//   }>;
// }

// const baseLocation = path.join("", "../volume/data");

// const getPath = (fileName: string) => {
//   return path.join("", "../volume/data", fileName);
// };

// const connFilePath = getPath("connection.xml");
// const tssFilePath = getPath("tss.xml");

// // 파일 경로
// const linkFilePath = getPath("links.geojson");
// const nodeFilePath = getPath("nodes.geojson");

// async function readGeoJSON(path: string): Promise<GeoJSON | null> {
//   try {
//     const data = await fs.promises.readFile(path, "utf-8");
//     const parsedData: GeoJSON = JSON.parse(data);
//     return parsedData;
//   } catch (error) {
//     console.error("Error reading or parsing GeoJSON file:", error);
//     return null;
//   }
// }

// async function writeXml(path: string, data: string): Promise<void> {
//   try {
//     await fs.promises.writeFile(path, data, "utf-8");
//     console.log(`XML data written to ${path}`);
//   } catch (error) {
//     console.error("Error writing XML file:", error);
//   }
// }

// // feature.geometry.coordinates는 [ [x1, y1], [x2, y2], ... ] 형태로 되어있음
// // GeoJSON의 LineString은 [ [x1, y1], [x2, y2], ... ] 형태로 되어있음
// // 따라서 feature.geometry.coordinates[0]는 첫 번째 좌표쌍을 의미함
// const toSimpleFeature = (feature: any) => {
//   const coordinates = feature.geometry.coordinates[0];
//   return {
//     type: "Feature",
//     geometry: {
//       ...feature.geometry,
//       coordinates: coordinates,
//     },
//     properties: feature.properties,
//   };
// };

// // const onlyJunction = (feature: any) => feature?.properties?.NODE_TYPE === "101";
// const onlyJunction = (feature: any) => true;

// function toSaltConnection(connections: any[]) {
//   const lines = [
//     `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`,
//     `<connections>`,
//   ];

//   connections.forEach(({ type, from, to, fromLane, toLane, tl, linkIndex }) => {
//     if (type) {
//       const line = `  <connection from="${from}" to="${to}" fromLane="${fromLane}" toLane="${toLane}" />`;
//       lines.push(line);
//     } else {
//       const line = `  <connection from="${from}" to="${to}" fromLane="${fromLane}" toLane="${toLane}" tl="${tl}" linkIndex="${linkIndex}"/>`;
//       lines.push(line);
//     }
//   });

//   lines.push(`</connections>`);
//   return lines.join("\n");
// }

// function toSaltTss(signals: any[]) {
//   const lines = [
//     `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`,
//     `<trafficSignalSystem>`,
//   ];
//   signals.forEach((signal) => {
//     const { nodeId, nodeName, schedules } = signal;
//     const line = `    <trafficSignal nodeID="${nodeId}" crossName="${nodeName}">`;
//     const schedulesLine = `        <schedule id="0" offset="${schedules[0].offset}">`;
//     lines.push(line);
//     lines.push(schedulesLine);
//     schedules.forEach((schedule: any) => {
//       schedule.phase.forEach((phase: any) => {
//         const { state, duration } = phase;
//         const line = `            <phase state="${state}" duration="${duration}" />`;
//         lines.push(line);
//       });
//     });
//     lines.push(`        </schedule>`);
//     lines.push(`    </trafficSignal>`);
//   });

//   lines.push(`</trafficSignalSystem>`);
//   return lines.join("\n");
// }

// // main

// export {
//   generate,
//   toSaltConnection,
//   toSaltTss,
//   onlyJunction,
//   toSimpleFeature,
//   writeXml,
//   readGeoJSON,
// };
// export type {};
