import { readFile } from "fs/promises";
import type { FeatureCollection } from "geojson";

import config from "../../cmd/config";

// 지도데이터가 준비된 SIGUNGU 목록
const codeToEngNameTable: Record<string, string> = {
  // 부산광역시
  "21010": "jung",
  "21020": "seo",
  "21030": "dong",
  "21040": "yeongdo",
  "21050": "busanjin",
  "21060": "dongnae",
  "21070": "nam",
  "21080": "buk",
  "21090": "haeundae",
  "21100": "saha",
  "21110": "geumjeong",
  "21120": "gangseo",
  "21130": "yeonje",
  "21140": "suyeong",
  "21150": "sasang",
  "21510": "gijang",

  // 울산광역시
  "26010": "jung",
  "26020": "nam",
  "26030": "dong",
  "26040": "buk",
  "26510": "ulju",

  // 경상남도
  "38070": "gimhae",
  "38100": "yangsan",
};
const readySigunguList = Object.keys(codeToEngNameTable);

export default defineEventHandler(async (event) => {
  const fileContent = await readFile(config.sigunguFile, "utf-8");
  const geojson: FeatureCollection = JSON.parse(fileContent);
  const features = geojson.features
    .filter((f: any) =>
      readySigunguList.includes(f.properties.SIGUNGU_CD.slice(0, 5)),
    )
    .map((feature: any) => {
      return {
        ...feature,
        properties: {
          ...feature.properties,
          SIGUNGU_ENM:
            codeToEngNameTable[feature.properties.SIGUNGU_CD + ""] || "",
        },
      };
    });
  return {
    type: "FeatureCollection",
    features: features,
  } as FeatureCollection;
});
