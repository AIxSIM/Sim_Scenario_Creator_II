import * as maptalks from "maptalks";
import * as turf from "@turf/turf";

/**
 * 원 내에 포함되는 목록 필터링
 * @param lineStrings - LineString 배열 (GeoJSON 형태)
 * @param centerLng - 원의 중심 경도
 * @param centerLat - 원의 중심 위도
 * @param radiusMeter - 원의 반지름 (미터)
 * @returns 필터링된 LineString 배열
 */
export function filterLineStringsInCircle(
  lineStrings: any[],
  centerLng: number,
  centerLat: number,
  radiusMeter: number,
): any[] {
  const center = turf.point([centerLng, centerLat]);
  const circle = turf.circle(center, radiusMeter, { units: "meters" });

  return lineStrings.filter((lineString) => {
    const geoLineString = ensureGeoJSONLineString(lineString);
    if (turf.booleanWithin(geoLineString, circle)) {
      return true;
    }
  });
}

/**
 * 원의 경계선에 교차하는 목록 필터링
 * @param lineStrings
 * @param centerLng
 * @param centerLat
 * @param radiusMeter
 * @returns
 */
export function filterLineStringsIntersectsCircle(
  lineStrings: any[],
  centerLng: number,
  centerLat: number,
  radiusMeter: number,
): any[] {
  const center = turf.point([centerLng, centerLat]);
  const circle = turf.circle(center, radiusMeter, { units: "meters" });

  return lineStrings.filter((lineString) => {
    const geoLineString = ensureGeoJSONLineString(lineString);
    const intersections = turf.lineIntersect(geoLineString, circle);

    const isIntersect = intersections.features.length > 0;
    return isIntersect;
  });
}

export function filterLineStringsIntersectsPolygon(
  lineStrings: any[],
  coordinates: any,
): any[] {
  const c2: any = coordinates[0].map((c: any) => {
    return [c.x, c.y];
  });

  const polygon = turf.polygon([c2]);

  return lineStrings.filter((lineString) => {
    const geoLineString = ensureGeoJSONLineString(lineString);
    const intersections = turf.lineIntersect(geoLineString, polygon);
    const isIntersect = intersections.features.length > 0;
    return isIntersect;
  });
}

export function filterLineStringsInPolygon(
  lineStrings: any[],
  coordinates: any,
): any[] {
  console.log("filter polygon");
  const c2: any = coordinates[0].map((c: any) => {
    return [c.x, c.y];
  });

  const polygon = turf.polygon([c2]);

  return lineStrings.filter((lineString) => {
    const geoLineString = ensureGeoJSONLineString(lineString);
    if (turf.booleanWithin(geoLineString, polygon)) {
      return true;
    }
  });
}

export function filterNodesInCricle(
  nodes: any[],
  centerLng: number,
  centerLat: number,
  radiusMeter: number,
): any[] {
  const center = turf.point([centerLng, centerLat]);
  const circle = turf.circle(center, radiusMeter, { units: "meters" });

  return nodes.filter((node) => {
    const point = turf.point([
      node.getCoordinates().x,
      node.getCoordinates().y,
    ]);
    return turf.booleanPointInPolygon(point, circle);
  });
}

/**
 * LineString이 원 내에 포함되거나 교차하는지 종합 판단
 */
function isLineStringInOrIntersectsCircle(
  lineString: any,
  circle: any,
): boolean {
  // 1. 완전히 포함되는 경우
  if (turf.booleanWithin(lineString, circle)) {
    return true;
  }

  // 2. 교차하는 경우
  if (turf.booleanIntersects(lineString, circle)) {
    return true;
  }

  return false;
}

/**
 * 다양한 형태의 LineString을 GeoJSON으로 변환
 */
function ensureGeoJSONLineString(lineString: any): any {
  if (lineString.type === "Feature") {
    if (lineString.geometry?.type === "LineString") {
      return turf.lineString(lineString.geometry.coordinates);
    }

    if (lineString.geometry?.type === "MultiLineString") {
      return turf.lineString(lineString.geometry.coordinates[0]);
    }
  }

  if (lineString.type === "LineString") {
    if (lineString.getCoordinates) {
      return turf.lineString(
        lineString.getCoordinates().map((coor: any) => {
          return toTurfCoordinate(coor);
        }),
      );
    }

    return turf.lineString(lineString.coordinates);
  }

  // MapTalks MultiLineString2인 경우

  if (lineString.type === "MultiLineString") {
    const coords_ = lineString.getCoordinates
      ? lineString.getCoordinates()
      : lineString.coordinates;
    const coords = coords_[0];
    return turf.lineString(
      coords.map((coor: any) => {
        return toTurfCoordinate(coor);
      }),
    );
  }

  // console.log(lineString);
  // GeoJson 포맷인 경우 처리
  if (lineString.geometry?.type === "MultiLineString") {
    const coords_ = lineString.geometry?.coordinates;
    const coords = coords_[0];
    return turf.lineString(
      coords.map((coor: any) => {
        return toTurfCoordinate(coor);
      }),
    );
  }

  // 좌표 배열인 경우
  if (Array.isArray(lineString) && Array.isArray(lineString[0])) {
    return turf.lineString(lineString);
  }

  // 좌표 배열이 coordinates 속성에 있는 경우
  if (lineString.coordinates && Array.isArray(lineString.coordinates)) {
    return turf.lineString(lineString.coordinates);
  }

  throw new Error("Invalid LineString format");
}

function toTurfCoordinate(coordinate: any): [number, number] {
  if (Array.isArray(coordinate)) {
    return [coordinate[0], coordinate[1]];
  }

  return [coordinate.x, coordinate.y];
}

/**
 * 거리 기반 필터링 (LineString의 가장 가까운 점이 원 반지름 내에 있는지)
 */
export function filterLineStringsByDistance(
  lineStrings: any[],
  centerLng: number,
  centerLat: number,
  radiusKm: number,
): any[] {
  const center = turf.point([centerLng, centerLat]);

  return lineStrings.filter((lineString) => {
    const geoLineString = ensureGeoJSONLineString(lineString);

    // LineString에서 중심점까지의 최단 거리
    const nearestPoint = turf.nearestPointOnLine(geoLineString, center);
    const distance = turf.distance(center, nearestPoint, {
      units: "kilometers",
    });

    return distance <= radiusKm;
  });
}

/**
 * 정확한 원 기반 LineString 필터링 (거리 계산 방식)
 * @param lineStrings - LineString 배열
 * @param centerLng - 원의 중심 경도
 * @param centerLat - 원의 중심 위도
 * @param radiusMeters - 원의 반지름 (미터)
 * @returns 필터링된 LineString 배열
 */
export function filterLineStringsInCircleAccurate(
  lineStrings: any[],
  centerLng: number,
  centerLat: number,
  radiusMeters: number,
): any[] {
  const center = turf.point([centerLng, centerLat]);
  const radiusKm = radiusMeters / 1000;

  // console.log(
  //   `Filtering with center: [${centerLng}, ${centerLat}], radius: ${radiusMeters}m`,
  // );

  return lineStrings.filter((lineString) => {
    const geoLineString = ensureGeoJSONLineString(lineString);

    // 방법 1: LineString의 가장 가까운 점까지의 거리 계산
    const nearestPoint = turf.nearestPointOnLine(geoLineString, center);
    const distance = turf.distance(center, nearestPoint, {
      units: "meters",
    });
    const distanceMeters = distance;

    const isInRange = distanceMeters <= radiusMeters;

    // 디버깅용 로그
    // if (isInRange) {
    //   console.log(
    //     `LineString included - distance: ${distanceMeters.toFixed(2)}m`,
    //   );
    // }

    return isInRange;
  });
}
export function filterNodesInPolygon(nodes: any[], coordinates: any): any[] {
  const c2: any = coordinates[0].map((c: any) => {
    return [c.x, c.y];
  });
  const polygon = turf.polygon([c2]);

  return nodes.filter((node) => {
    const point = turf.point([
      node.getCoordinates().x,
      node.getCoordinates().y,
    ]);
    return turf.booleanPointInPolygon(point, polygon);
  });
}

// export { calculateAreaWeightedCentroid };

/**
 * 폴리곤의 중심 좌표를 찾아서 반환한다.
 * @param polygon
 * @returns
 */
export function calculateAreaWeightedCentroid(polygon: any) {
  // maptalks Polygon 또는 MultiPolygon에서 좌표 추출
  let rings: maptalks.Coordinate[][][] = [];
  if (polygon instanceof maptalks.MultiPolygon) {
    // MultiPolygon: 각 폴리곤의 외곽과 구멍을 처리
    rings = polygon.getCoordinates() as maptalks.Coordinate[][][];
  } else if (polygon instanceof maptalks.Polygon) {
    // 단일 Polygon: 외곽과 구멍 포함
    rings = [polygon.getCoordinates() as maptalks.Coordinate[][]];
  } else {
    return null; // 유효하지 않은 입력
  }

  let totalArea = 0;
  let weightedX = 0;
  let weightedY = 0;

  // 모든 폴리곤(ring 배열)을 순회
  for (let ringGroup of rings) {
    // ringGroup: [outerRing, innerRing1, innerRing2, ...]
    for (let i = 0; i < ringGroup.length; i++) {
      const ring = ringGroup[i];
      if (ring.length < 3) continue; // 유효하지 않은 ring

      // 첫 번째 ring은 외곽(양수 면적), 나머지는 구멍(음수 면적)
      const isOuter = i === 0;
      const areaSign = isOuter ? 1 : -1;

      // 기준 vertex (첫 번째 점)
      const p0 = ring[0];

      // 삼각형 분해
      let ringArea = 0;
      let ringWeightedX = 0;
      let ringWeightedY = 0;

      for (let j = 1; j < ring.length - 1; j++) {
        const p1 = ring[j];
        const p2 = ring[j + 1];

        // 삼각형 면적 계산 (신발끈 공식)
        const area =
          0.5 *
          (p0.x * (p1.y - p2.y) + p1.x * (p2.y - p0.y) + p2.x * (p0.y - p1.y));

        // 삼각형 중심 계산
        const centroidX = (p0.x + p1.x + p2.x) / 3;
        const centroidY = (p0.y + p1.y + p2.y) / 3;

        // 가중치 합산
        ringWeightedX += area * centroidX;
        ringWeightedY += area * centroidY;
        ringArea += area;
      }

      // ring 전체의 가중치 적용 (외곽: 양수, 구멍: 음수)
      weightedX += ringWeightedX * areaSign;
      weightedY += ringWeightedY * areaSign;
      totalArea += ringArea * areaSign;
    }
  }

  // 면적이 0에 가까운 경우 예외 처리
  if (Math.abs(totalArea) < 1e-10) {
    return null;
  }

  // 최종 중심 좌표 계산
  return new maptalks.Coordinate(weightedX / totalArea, weightedY / totalArea);
}

/**
 * 주어진 중심점을 기준으로 정다각형을 생성합니다.
 *
 * @param {maptalks.Coordinate} center - 다각형의 중심 좌표 (maptalks.Coordinate 객체)
 * @param {number} radius - 중심점에서 각 꼭짓점까지의 거리 (반지름)
 * @param {number} numberOfVertices - 생성할 다각형의 꼭짓점 수 (예: 3은 삼각형, 4는 사각형)
 * @param {number} [rotationDegrees=0] - 다각형의 회전 각도 (단위: degree). 0도는 첫 꼭짓점이 동쪽(오른쪽)에 위치합니다.
 * @returns {maptalks.Polygon|null} 생성된 maptalks.Polygon 객체. 유효하지 않은 입력 시 null을 반환합니다.
 */
export function createRegularPolygon(
  center: maptalks.Coordinate,
  radius: number,
  numberOfVertices: number,
  projection: maptalks.projection.ProjectionType,
  rotationDegrees = 0,
) {
  // 1. 입력 값 유효성 검사
  if (
    !(center instanceof maptalks.Coordinate) ||
    radius <= 0 ||
    numberOfVertices < 3 ||
    !projection
  ) {
    console.error(
      "Invalid input: center, radius, numberOfVertices, and projection must be valid.",
    );
    return null;
  }

  const coordinates = [];

  // 2. 중심점을 지리 좌표(lat/lng)에서 투영 좌표(meter)로 변환
  const projectedCenter = projection.project(center);

  // 3. 각도 계산 (라디안으로 변환)
  const startAngleRad = rotationDegrees * (Math.PI / 180);
  const angleStepRad = (2 * Math.PI) / numberOfVertices;

  // 4. 투영 좌표계(미터 단위)에서 각 꼭짓점의 위치 계산
  for (let i = 0; i < numberOfVertices; i++) {
    const currentAngle = startAngleRad + i * angleStepRad;

    // x = r * cos(θ), y = r * sin(θ) 공식을 사용하여 미터 단위 오프셋 계산
    // maptalks의 화면 좌표계는 y축이 아래로 향하므로 sin 결과에 -1을 곱하거나 각도를 반전해야 할 수 있으나,
    // project/unproject 공간에서는 일반적인 수학 좌표계를 따릅니다.
    const projectedX = projectedCenter.x + radius * Math.cos(currentAngle);
    const projectedY = projectedCenter.y + radius * Math.sin(currentAngle);

    // 5. 계산된 꼭짓점의 투영 좌표를 다시 지리 좌표(lat/lng)로 변환
    const vertexCoord = projection.unproject(
      new maptalks.Point(projectedX, projectedY),
    );
    coordinates.push(vertexCoord);
  }

  // 6. 다각형 링을 닫기 위해 첫 번째 좌표를 마지막에 추가
  coordinates.push({ x: coordinates[0].x, y: coordinates[0].y });
  // coordinates.push({ x: coordinates[0].x, y: coordinates[1].y });

  // 7. maptalks.Polygon 객체 생성 및 반환
  // return new maptalks.Polygon([coordinates]);
  return coordinates;
}

export function normalizePolygonCoordinates(coordinates: any): number[][] {
  const firstRing = coordinates?.[0];
  const firstPosition = firstRing?.[0];
  const ring =
    Array.isArray(firstRing) &&
    (Array.isArray(firstPosition) ||
      (firstPosition !== null && typeof firstPosition === "object"))
      ? firstRing
      : coordinates;
  if (!Array.isArray(ring)) return [];
  const normalized = ring
    .map((coordinate: any) =>
      Array.isArray(coordinate)
        ? [Number(coordinate[0]), Number(coordinate[1])]
        : [Number(coordinate?.x), Number(coordinate?.y)],
    )
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));

  if (
    normalized.length > 0 &&
    (normalized[0][0] !== normalized[normalized.length - 1][0] ||
      normalized[0][1] !== normalized[normalized.length - 1][1])
  ) {
    normalized.push([...normalized[0]]);
  }

  return normalized;
}

export function isLinkWithinArea(link: any, area: any) {
  const segments =
    link.geometry?.type === "MultiLineString"
      ? link.geometry.coordinates
      : link.geometry?.type === "LineString"
        ? [link.geometry.coordinates]
        : [];
  return (
    segments.length > 0 &&
    segments.every((coordinates: number[][]) =>
      turf.booleanWithin(turf.lineString(coordinates), area),
    )
  );
}
