// 링크와 연결 XML을 이용해 노드별 연결 목록을 생성하는 CLI
import { createReadStream } from "node:fs";
import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { SaxesParser } from "saxes";

type Connection = { from: string; to: string; fromLane: number; toLane: number };

type Attributes = Record<string, string>;

async function readElements(path: string, rootName: string, elementName: string, visit: (attributes: Attributes) => void) {
  const parser = new SaxesParser();
  let depth = 0;
  parser.on("opentag", (tag) => {
    if (depth === 0 && tag.name !== rootName) {
      throw new Error(`${path}: 루트 요소가 ${rootName}이 아닙니다.`);
    }
    if (depth === 1 && tag.name === elementName) visit(tag.attributes as Attributes);
    depth++;
  });
  parser.on("closetag", () => { depth--; });
  for await (const chunk of createReadStream(path, { encoding: "utf8" })) parser.write(chunk);
  parser.close();
}

function required(attributes: Attributes, name: string): string {
  const value = attributes[name];
  if (!value) throw new Error(`${name} 속성이 없습니다.`);
  return value;
}

function lane(attributes: Attributes, name: string): number {
  const value = required(attributes, name);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value))) {
    throw new Error(`잘못된 ${name} 값: ${value}`);
  }
  return Number(value);
}

async function main() {
  const basePath = process.argv[2] ?? "/home/modutech/Projects/synthetic-data-modeler-volume/data/map_xml";
  const outputPath = process.argv[3] ?? "conn_by_node.json";
  const filename = "ETRI_entire_v1.2";
  const nodes = new Set<string>();
  await readElements(join(basePath, "nodes", `${filename}.nod.xml`), "nodes", "node", (element) => {
    nodes.add(required(element, "id"));
  });
  const edges = new Map<string, { from: string; to: string }>();
  await readElements(join(basePath, "links", `${filename}.edg.offset.xml`), "edges", "edge", (element) => {
    const id = required(element, "id");
    if (edges.has(id)) throw new Error(`중복된 링크 ID: ${id}`);
    edges.set(id, { from: required(element, "from"), to: required(element, "to") });
  });

  const groups: Record<string, { connections: Connection[] }> = Object.create(null);
  await readElements(join(basePath, "connections", `${filename}.con.xml`), "connections", "connection", (element) => {
    const from = required(element, "from");
    const to = required(element, "to");
    const incoming = edges.get(from);
    const outgoing = edges.get(to);
    if (!incoming || !outgoing) throw new Error(`연결의 링크를 찾을 수 없습니다: ${from} → ${to}`);
    const nodeId = incoming.to;
    if (nodeId !== outgoing.from || !nodes.has(nodeId)) {
      throw new Error(`연결의 공통 노드를 확인할 수 없습니다: ${from} → ${to}`);
    }
    (groups[nodeId] ??= { connections: [] }).connections.push({
      from, to, fromLane: lane(element, "fromLane"), toLane: lane(element, "toLane"),
    });
  });
  await writeFile(outputPath, `${JSON.stringify(groups, null, 2)}\n`, "utf8");
  console.log(`${Object.keys(groups).length}개 노드의 연결 정보를 ${outputPath}에 저장했습니다.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
