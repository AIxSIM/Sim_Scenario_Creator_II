import path from "path";
import config from "~/cmd/config";

export function getFilePaths(scenarioId: string, eventId: string = "") {
  const baseDir = getBaseDir(scenarioId, eventId);
  const filePaths = {
    nodes: path.join(baseDir, "nodes.json"),
    connections: path.join(baseDir, "connections.json"),
    signals: path.join(baseDir, "tss.json"),
    edges: path.join(baseDir, "edges.json"),
    agentareas: path.join(baseDir, "agentareas.json"),
    oneway: path.join(baseDir, "oneway.json"),
    uturn: path.join(baseDir, "uturn.json"),
    accessControls: path.join(baseDir, "accesscontrols.json"),
    base: baseDir,
  };
  return filePaths;
}

// export function getBaseFilePaths() {
//   return {
//     baseConnections: config.saltConnectionXmlPath,
//   };
// }
/**
 * 시나리오별 이벤트 디렉토리
 * ex) /{base_dir}/scenarios/{scenario_id}/{event_id}
 * @param scenarioId
 * @param eventId
 * @returns
 */
export function getBaseDir(scenarioId: string, eventId: string = "") {
  const baseDir = path.join(config.scenarioPath, scenarioId, eventId);
  return baseDir;
}

export function getScenarioDir(scenarioId: string) {
  return path.join(config.scenarioPath, scenarioId);
}
