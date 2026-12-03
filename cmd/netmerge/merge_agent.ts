import fs from "fs/promises";
import path from "node:path";
import * as turf from "@turf/turf";
import {
  filterLineStringsInCircle,
  normalizePolygonCoordinates,
} from "~/utils/maputils";
import { getTree } from "~/server/api/edges/index.get";
import { getFilePaths } from "~/server/utils/filepath";

// 에이전트 정보를 사용해서 csv 파일을 생성한다.
export async function mergeAgent(
  agents: any[],
  shelters: any[],
  scenarioId: string,
  outputPath: string,
) {
  const tazEdges = new Map<string, string[]>();
  const odRows: string[][] = [];

  let oCounter = 0;
  let dCounter = 0;
  const origins: any = {};
  const destinations: any = {};
  for (const agent of agents) {
    const filePaths = getFilePaths(scenarioId, agent.eventId);
    const data = await fs.readFile(filePaths.agentareas, "utf-8");
    const areas = JSON.parse(data);
    const startArea = areas[agent.start.id];
    let endArea = areas[agent.end.id];
    let startLinks = [];
    let endLinks = [];

    let originName = "origin";
    let destName = "";

    let oType = "area";
    let dType = "area";

    if (agent.start.type === "area") {
      startLinks = await findLinks(startArea);
      originName = agent.start.dongName || agent.start.name || "origin";
    }

    if (agent.start.dongCode) {
      startLinks = [agent.start.dongCode];
      oType = "dong";
    }

    if (agent.end.type === "area") {
      endLinks = await findLinks(endArea);
    } else if (agent.end.type === "shelter") {
      // 대피소인 경우에는 대피소의 좌표를 기준으로 검색한다.
      const shelterArea = {
        type: "circle",
        center: agent.end.center,
        radius: 500, // unit: meter
      };

      // shelter 인 경우에는 endArea 객체를 새로 생성한다.
      endArea = {
        id: agent.end.shelterId,
      };

      endLinks = await findLinks(shelterArea);
      dType = "shelter";
    }

    const shelter = shelters.find((e: any) => e.id === agent.end.id);

    destName = "destination";
    if (shelter) {
      destName = shelter.name;
    }

    let oName = "";
    if (!origins[originName]) {
      oCounter++;
    }

    let dName = "";
    if (!destinations[destName]) {
      dCounter++;
    }
    oName = `origin_${oType}_${oCounter}`;
    dName = `destination_${dType}_${dCounter}`;
    origins[originName] = originName;
    destinations[destName] = destName;

    tazEdges.set(oName, startLinks);
    tazEdges.set(dName, endLinks);
    odRows.push(
      [
        oName,
        dName,
        agent.volume,
        timeToSeconds(agent.startTime),
        timeToSeconds(agent.endTime),
        agent.duration,
      ].map(String),
    );
  }

  await fs.mkdir(outputPath, { recursive: true });
  const csvRow = (values: unknown[]) =>
    values
      .map((value) => {
        const text = String(value ?? "");
        return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
      })
      .join(",");
  const tazRows = [
    ["taz", "edges"],
    ...Array.from(tazEdges, ([taz, edges]) => [taz, edges.join(" ")]),
  ];
  const odMatrixRows = [
    ["o_taz", "d_taz", "volume", "starttime", "endtime", "duration"],
    ...odRows,
  ];

  await Promise.all([
    fs.writeFile(
      path.join(outputPath, "taz_edges_event.csv"),
      `${tazRows.map(csvRow).join("\n")}\n`,
      "utf-8",
    ),
    fs.writeFile(
      path.join(outputPath, "od_matrix_event.csv"),
      `${odMatrixRows.map(csvRow).join("\n")}\n`,
      "utf-8",
    ),
  ]);
}

function formatTime(value: string) {
  const digits = String(value ?? "").replace(/\D/g, "");
  if (digits.length === 4) return `${digits}00`;
  if (digits.length === 5) return digits.padStart(6, "0");
  return digits || String(value ?? "");
}

function timeToSeconds(value: string) {
  const timeValue =
    String(value ?? "")
      .split("T")
      .pop() ?? "";
  const time = formatTime(timeValue).padStart(6, "0");
  const hours = Number(time.slice(0, 2));
  const minutes = Number(time.slice(2, 4));
  const seconds = Number(time.slice(4, 6));
  return hours * 60 * 60 + minutes * 60 + seconds;
}

function filterLinksWithinPolygon(links: any[], polygon: any) {
  return links.filter((link) => {
    const geometry =
      link.type === "Feature" ? link.geometry : (link.geometry ?? link);
    const segments =
      geometry?.type === "LineString"
        ? [geometry.coordinates]
        : geometry?.type === "MultiLineString"
          ? geometry.coordinates
          : [];

    return (
      segments.length > 0 &&
      segments.every((coordinates: number[][]) =>
        turf.booleanWithin(turf.lineString(coordinates), polygon),
      )
    );
  });
}

async function findLinks(area: any) {
  const polygonCoordinates =
    area.type === "polygon"
      ? normalizePolygonCoordinates(area.coordinates)
      : [];
  if (area.type === "polygon") {
    // console.log("input:", area.coordinates);
    // console.log("polygonCoordinates", polygonCoordinates);
    if (polygonCoordinates.length < 4) {
      throw new Error("polygon area coordinates are invalid");
    }
  }
  const areaBoundary =
    area.type === "polygon"
      ? turf.polygon([polygonCoordinates])
      : turf.circle(turf.point([area.center.x, area.center.y]), area.radius, {
          units: "meters",
        });
  const linkGeojson = (await getTree()).all();
  const inside =
    area.type === "polygon"
      ? filterLinksWithinPolygon(linkGeojson.features, areaBoundary)
      : filterLineStringsInCircle(
          linkGeojson.features,
          area.center.x,
          area.center.y,
          area.radius,
        );

  return inside.map((link: any) => link.properties?.LINK_ID);
}
