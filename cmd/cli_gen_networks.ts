import { mergeNode, mergeEdge, mergeConnections, mergeTss } from "./netmerge";

import dotenv from "dotenv";

dotenv.config();
import config from "~/cmd/config";

(async () => {
  const scenarioId = "365c6d0a-3430-457d-ab77-0be8e5524d08";
  const eventId = "fa7564c6-e41d-48c9-ae75-d791fba4050a";

  // await mergeNode(scenarioId);
  // await mergeEdge(scenarioId);
  // await mergeTss(scenarioId);
  // await mergeConnections(scenarioId);
})();
