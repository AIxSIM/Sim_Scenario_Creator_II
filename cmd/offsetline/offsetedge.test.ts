// 오프셋 edge CLI의 먼 miter 교점 방지 동작을 검증하는 테스트
import { describe, expect, test } from "bun:test";
import { distance, length, lineString } from "@turf/turf";
import { offsetBidirectionalEdges, offsetShape } from "./offsetedge";

function parseShape(shape: string) {
  return shape.split(" ").map((coordinate) => {
    const [longitude, latitude] = coordinate.split(",").map(Number);
    return [longitude, latitude] as [number, number];
  });
}

describe("offsetShape", () => {
  test("실제 끝부분의 역방향 돌출을 제거하고 끝점으로 직선 진행한다", () => {
    const shape = "129.212267,35.253043 129.212716,35.253242 129.212748,35.253247 129.212759,35.253246 129.212787,35.253238 129.212799,35.253227 129.212853,35.253171 129.213356,35.252565 129.213410,35.252508 129.213451,35.252476 129.213518,35.252456 129.214030,35.252435 129.213955,35.252441";
    for (const input of [shape, shape.split(" ").reverse().join(" ")]) {
      const result = parseShape(offsetShape(input, 5));
      const original = parseShape(input);
      const end = input === shape ? result.at(-1)! : result[0];
      const originalEnd = input === shape ? original.at(-1)! : original[0];
      expect(distance(end, originalEnd, { units: "meters" })).toBeCloseTo(5, 0);
      expect(result).toHaveLength(12);
      expect(length(lineString(result), { units: "meters" })).toBeLessThan(
        length(lineString(original), { units: "meters" }),
      );
    }
  });

  test("긴 끝부분 역방향 구간은 유지한다", () => {
    const result = parseShape(offsetShape("129,35 129.001,35 129.0008,35", 5));
    expect(result).toHaveLength(4);
  });

  test("중복 좌표를 제거하고 서로 다른 점이 없으면 오류를 반환한다", () => {
    const result = offsetShape("129,35 129,35 129.001,35", 5);
    expect(result).not.toContain("NaN");
    expect(parseShape(result)).toHaveLength(2);
    expect(() => offsetShape("129,35 129,35", 5)).toThrow();
  });

  test("남북 및 동서 선을 지정한 거리만큼 오른쪽으로 이동한다", () => {
    for (const shape of ["129,35 129.001,35", "129,35 129,35.001"]) {
      const original = parseShape(shape)[0];
      const shifted = parseShape(offsetShape(shape, 5))[0];
      expect(distance(original, shifted, { units: "meters" })).toBeCloseTo(5, 1);
    }
  });

  test("끝의 짧은 역방향 잡음을 정리하고 끝점은 보존한다", () => {
    const result = parseShape(offsetShape("129,35 129.001,35 129.000999,35.000001", 5));
    expect(result).toHaveLength(2);
    expect(result[1][0]).toBeCloseTo(129.000999, 5);
    expect(result[1][1]).toBeLessThan(35);
  });

  test("실제 입력의 짧은 역방향 구간이 지그재그를 만들지 않는다", () => {
    const shape = "129.05579,35.211803 129.055396,35.211905 129.055399,35.211904 129.051358,35.212942";
    const result = parseShape(offsetShape(shape, 5));
    expect(result).toHaveLength(3);
    expect(length(lineString(result), { units: "meters" })).toBeLessThan(
      length(lineString(parseShape(shape)), { units: "meters" }) + 1,
    );
  });

  test("짧은 정상 곡선은 유지한다", () => {
    const result = parseShape(offsetShape("129,35 129.001,35 129.001001,35.000001 129.001,35.001", 5));
    expect(result.length).toBeGreaterThan(2);
  });

  test("한쪽 shape가 잘못되면 쌍 전체를 변경하지 않는다", () => {
    const xml = '<edge id="a" from="1" to="2" shape="129,35 129.001,35"/><edge id="b" from="2" to="1" shape="129,35 129,35"/>';
    const result = offsetBidirectionalEdges(xml, 5);
    expect(result.xml).toBe(xml);
    expect(result.summary.skippedInvalidShape).toBe(2);
  });

  test("거의 역방향인 인접 세그먼트에서 먼 miter 교점을 bevel 조인으로 대체한다", () => {
    const shape =
      "129.235874,35.267135 129.235873,35.267081 129.235885,35.267656 129.235888,35.267710";
    const originalLength = length(lineString(parseShape(shape)), {
      units: "meters",
    });
    const offsetLength = length(lineString(parseShape(offsetShape(shape, 3))), {
      units: "meters",
    });

    expect(offsetLength).toBeLessThan(originalLength + 20);
  });
});
