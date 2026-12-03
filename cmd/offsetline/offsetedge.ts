// 양방향 edge XML shape를 진행 방향 기준 오른쪽으로 오프셋하는 CLI
import { readFile, writeFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

type Position = [number, number];

type EdgeRecord = {
  xml: string;
  id: string;
  from: string;
  to: string;
  shape?: string;
};

type Summary = {
  totalEdges: number;
  offsetEdges: number;
  offsetPairs: number;
  skippedMissingShape: number;
  skippedInvalidShape: number;
  skippedAmbiguousPair: number;
};

const DEFAULT_OFFSET_METERS = 3;
const MAX_MITER_MULTIPLIER = 4;
const EARTH_RADIUS_METERS = 6371008.8;
const CURRENT_FILE_PATH = fileURLToPath(import.meta.url);
const DEFAULT_INPUT_PATH = join(dirname(CURRENT_FILE_PATH), "sample_edges.xml");
const EDGE_PATTERN = /<edge\b[^>]*\/>/gi;

function usage() {
  return [
    "사용법: bun run cmd/offsetline/offsetedge.ts [옵션]",
    "",
    "옵션:",
    "  -i, --input <path>     입력 edge XML 경로",
    "  -o, --output <path>    출력 edge XML 경로",
    "  -d, --offset <meters> 오프셋 거리. 기본값: 3",
    "  -h, --help             도움말 출력",
  ].join("\n");
}

function defaultOutputPath(inputPath: string) {
  const extension = ".xml";
  const name = basename(inputPath);
  const outputName = name.toLowerCase().endsWith(extension)
    ? `${name.slice(0, -extension.length)}.offset.xml`
    : `${name}.offset.xml`;

  return join(dirname(inputPath), outputName);
}

function parseArguments(args: string[]) {
  let inputPath = DEFAULT_INPUT_PATH;
  let outputPath: string | undefined;
  let offsetMeters = DEFAULT_OFFSET_METERS;

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];

    if (argument === "-h" || argument === "--help") {
      console.log(usage());
      process.exit(0);
    }

    const value = args[index + 1];
    if (!value || value.startsWith("-")) {
      throw new Error(`${argument} 옵션의 값이 필요합니다.`);
    }

    if (argument === "-i" || argument === "--input") {
      inputPath = value;
    } else if (argument === "-o" || argument === "--output") {
      outputPath = value;
    } else if (argument === "-d" || argument === "--offset") {
      offsetMeters = Number(value);
    } else {
      throw new Error(`알 수 없는 옵션입니다: ${argument}`);
    }

    index += 1;
  }

  if (!Number.isFinite(offsetMeters) || offsetMeters <= 0) {
    throw new Error("오프셋 거리는 0보다 큰 숫자여야 합니다.");
  }

  return {
    inputPath,
    outputPath: outputPath ?? defaultOutputPath(inputPath),
    offsetMeters,
  };
}

function readAttribute(xml: string, name: string) {
  const match = xml.match(new RegExp(`\\b${name}=(['\"])(.*?)\\1`, "i"));
  return match?.[2];
}

function parseEdges(xml: string): EdgeRecord[] {
  return [...xml.matchAll(EDGE_PATTERN)].map(([edgeXml]) => {
    const id = readAttribute(edgeXml, "id");
    const from = readAttribute(edgeXml, "from");
    const to = readAttribute(edgeXml, "to");

    if (!id || !from || !to) {
      throw new Error("id, from, to 속성이 없는 edge가 있습니다.");
    }

    return { xml: edgeXml, id, from, to, shape: readAttribute(edgeXml, "shape") };
  });
}

function parseShape(shape: string): Position[] {
  const coordinates = shape.trim().split(/\s+/).map((coordinate) => {
    const [longitude, latitude, ...rest] = coordinate.split(",").map(Number);

    if (
      rest.length > 0 ||
      !Number.isFinite(longitude) ||
      !Number.isFinite(latitude)
    ) {
      throw new Error(`잘못된 좌표입니다: ${coordinate}`);
    }

    return [longitude, latitude] as Position;
  });

  if (coordinates.length < 2) {
    throw new Error("shape에는 두 개 이상의 좌표가 필요합니다.");
  }

  return coordinates;
}

function formatShape(coordinates: Position[]) {
  return coordinates
    .map(([longitude, latitude]) => `${longitude.toFixed(6)},${latitude.toFixed(6)}`)
    .join(" ");
}

function replaceShape(edgeXml: string, shape: string) {
  return edgeXml.replace(/\bshape=(['\"])(.*?)\1/i, `shape=\"${shape}\"`);
}

function pairKey(edge: EdgeRecord) {
  return [edge.from, edge.to].sort().join("\u0000");
}

function intersectLines(first: Position[], second: Position[]) {
  const [firstStart, firstEnd] = first;
  const [secondStart, secondEnd] = second;
  const firstVector: Position = [
    firstEnd[0] - firstStart[0],
    firstEnd[1] - firstStart[1],
  ];
  const secondVector: Position = [
    secondEnd[0] - secondStart[0],
    secondEnd[1] - secondStart[1],
  ];
  const cross =
    firstVector[0] * secondVector[1] - firstVector[1] * secondVector[0];

  const scale = Math.hypot(...firstVector) * Math.hypot(...secondVector);
  if (Math.abs(cross) <= 1e-10 * scale) return undefined;

  const startDifference: Position = [
    secondStart[0] - firstStart[0],
    secondStart[1] - firstStart[1],
  ];
  const factor =
    (startDifference[0] * secondVector[1] -
      startDifference[1] * secondVector[0]) /
    cross;

  return [
    firstStart[0] + factor * firstVector[0],
    firstStart[1] + factor * firstVector[1],
  ] as Position;
}

function offsetSegment(start: Position, end: Position, offsetMeters: number) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const length = Math.hypot(dx, dy);
  const shift: Position = [offsetMeters * dy / length, -offsetMeters * dx / length];
  return [start, end].map(([x, y]) => [x + shift[0], y + shift[1]] as Position);
}

export function offsetShape(shape: string, offsetMeters: number) {
  const original = parseShape(shape);
  const origin = original[0];
  const radians = Math.PI / 180;
  const longitudeScale = EARTH_RADIUS_METERS * radians * Math.cos(origin[1] * radians);
  const latitudeScale = EARTH_RADIUS_METERS * radians;
  if (Math.abs(longitudeScale) < 1e-6) throw new Error("극점에서는 오프셋할 수 없습니다.");
  const coordinates = original.map(([longitude, latitude]) => [
    (longitude - origin[0]) * longitudeScale,
    (latitude - origin[1]) * latitudeScale,
  ] as Position).filter((point, index, points) =>
    index === 0 || point[0] !== points[index - 1][0] || point[1] !== points[index - 1][1],
  );
  if (coordinates.length < 2) throw new Error("서로 다른 좌표가 두 개 이상 필요합니다.");

  // 끝점은 유지하고 짧게 되돌아간 끝 구간의 안쪽 꼭짓점을 제거한다.
  for (const atStart of [true, false]) {
    while (coordinates.length > 2) {
      const points = atStart ? coordinates.slice(0, 3) : coordinates.slice(-3).reverse();
      const [end, corner, neighbor] = points;
      const dx = end[0] - corner[0];
      const dy = end[1] - corner[1];
      const nx = corner[0] - neighbor[0];
      const ny = corner[1] - neighbor[1];
      const length = Math.hypot(dx, dy);
      const neighborLength = Math.hypot(nx, ny);
      if (length > offsetMeters * 2 || neighborLength < length * 3 ||
          dx * nx + dy * ny >= -0.5 * length * neighborLength) break;
      coordinates.splice(atStart ? 1 : coordinates.length - 2, 1);
    }
  }

  // 짧은 역방향 잡음만 제거하고 양 끝의 원본 위치는 보존한다.
  const maxShortLength = Math.min(1, offsetMeters / 4);
  for (let index = 0; index < coordinates.length - 1 && coordinates.length > 2;) {
    const start = coordinates[index];
    const end = coordinates[index + 1];
    const dx = end[0] - start[0];
    const dy = end[1] - start[1];
    const shortLength = Math.hypot(dx, dy);
    if (shortLength === 0) {
      coordinates.splice(index === 0 ? 1 : index, 1);
      index = Math.max(0, index - 1);
      continue;
    }
    const neighbors = [index > 0 ? coordinates[index - 1] : undefined,
      index + 2 < coordinates.length ? coordinates[index + 2] : undefined];
    const reversed = shortLength <= maxShortLength && neighbors.some((neighbor, side) => {
      if (!neighbor) return false;
      const nx = side === 0 ? start[0] - neighbor[0] : neighbor[0] - end[0];
      const ny = side === 0 ? start[1] - neighbor[1] : neighbor[1] - end[1];
      const length = Math.hypot(nx, ny);
      return length >= shortLength * 3 && dx * nx + dy * ny < -0.5 * shortLength * length;
    });
    if (reversed) {
      coordinates.splice(index === 0 ? 1 : index, 1);
      index = Math.max(0, index - 1);
    } else {
      index += 1;
    }
  }
  const offsetSegments = coordinates.slice(1).map((coordinate, index) =>
    offsetSegment(coordinates[index], coordinate, offsetMeters),
  );
  const offsetCoordinates: Position[] = [offsetSegments[0][0]];
  const maxMiterMeters = offsetMeters * MAX_MITER_MULTIPLIER;

  for (let index = 1; index < offsetSegments.length; index += 1) {
    const previousSegment = offsetSegments[index - 1];
    const nextSegment = offsetSegments[index];
    const intersection = intersectLines(previousSegment, nextSegment);
    const miterMeters = intersection
      ? Math.hypot(intersection[0] - coordinates[index][0], intersection[1] - coordinates[index][1])
      : Infinity;

    if (intersection && miterMeters <= maxMiterMeters) {
      offsetCoordinates.push(intersection);
    } else {
      // 급격한 U턴이나 거의 평행한 세그먼트에서는 먼 교점 대신 bevel 조인을 사용한다.
      offsetCoordinates.push(previousSegment[1], nextSegment[0]);
    }
  }

  offsetCoordinates.push(offsetSegments.at(-1)![1]);
  return formatShape(offsetCoordinates.map(([x, y]) => [
    origin[0] + x / longitudeScale, origin[1] + y / latitudeScale,
  ]));
}

export function offsetBidirectionalEdges(xml: string, offsetMeters: number) {
  const edges = parseEdges(xml);
  const groups = new Map<string, EdgeRecord[]>();
  const replacements = new Map<string, string>();
  const summary: Summary = {
    totalEdges: edges.length,
    offsetEdges: 0,
    offsetPairs: 0,
    skippedMissingShape: 0,
    skippedInvalidShape: 0,
    skippedAmbiguousPair: 0,
  };

  for (const edge of edges) {
    const group = groups.get(pairKey(edge)) ?? [];
    group.push(edge);
    groups.set(pairKey(edge), group);
  }

  for (const group of groups.values()) {
    if (group.length !== 2 || group[0].from !== group[1].to || group[0].to !== group[1].from) {
      if (group.length > 1) summary.skippedAmbiguousPair += group.length;
      continue;
    }

    if (!group[0].shape || !group[1].shape) {
      summary.skippedMissingShape += group.filter((edge) => !edge.shape).length;
      continue;
    }

    try {
      const pairReplacements = group.map((edge) => {
        // 양방향 edge 모두 진행 방향의 오른쪽으로 이동하면 지도상 서로 반대편에 위치한다.
        return [edge.xml, replaceShape(edge.xml, offsetShape(edge.shape!, offsetMeters))] as const;
      });
      for (const [original, replacement] of pairReplacements) replacements.set(original, replacement);
      summary.offsetPairs += 1;
      summary.offsetEdges += 2;
    } catch (error) {
      summary.skippedInvalidShape += group.length;
      console.warn(`edge ${group.map((edge) => edge.id).join(", ")}를 건너뜁니다: ${String(error)}`);
    }
  }

  return {
    xml: xml.replace(EDGE_PATTERN, (edgeXml) => replacements.get(edgeXml) ?? edgeXml),
    summary,
  };
}

async function main() {
  const { inputPath, outputPath, offsetMeters } = parseArguments(process.argv.slice(2));
  const inputXml = await readFile(inputPath, "utf8");
  const { xml, summary } = offsetBidirectionalEdges(inputXml, offsetMeters);

  await writeFile(outputPath, xml, "utf8");

  console.log(`완료: ${outputPath}`);
  console.log(`오프셋 거리: ${offsetMeters}m`);
  console.log(`처리한 edge: ${summary.offsetEdges}개 (${summary.offsetPairs}쌍)`);
  console.log(`shape 누락으로 건너뜀: ${summary.skippedMissingShape}개`);
  console.log(`잘못된 shape로 건너뜀: ${summary.skippedInvalidShape}개`);
  console.log(`모호한 노드 쌍으로 건너뜀: ${summary.skippedAmbiguousPair}개`);
}

if (process.argv[1] && resolve(process.argv[1]) === CURRENT_FILE_PATH) {
  main().catch((error) => {
    console.error(`실패: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  });
}
