import fs from "fs/promises";
import path from "path";

import { getFilePaths } from "~/server/utils/filepath";
import config from "../../../cmd/config";

export default defineEventHandler(async (event) => {
  const nodeId = event.context.params?.nodeId;
  const query = getQuery(event);
  const scenarioId = query.scenarioId as string;
  const eventId = query.eventId as string;
  const withMetadata = query.includeMetadata === "true";
  const respond = (connections: any[], isTL?: boolean) =>
    withMetadata
      ? { connections, isTL: typeof isTL === "boolean" ? isTL : connections.some((connection) => !!connection.tl) }
      : connections;

  logger.info("get connections", {
    nodeId,
    scenarioId,
    eventId,
  });

  if (!nodeId) return respond([]);

  // If projectId is provided, try to load from project-specific connections.json
  if (scenarioId) {
    const filePaths = getFilePaths(scenarioId, eventId);

    try {
      const data = await fs.readFile(filePaths.connections, "utf-8");

      const allConnections = JSON.parse(data);

      const nodeData = allConnections[nodeId];

      if (nodeData && nodeData.connections) {
        return respond(nodeData.connections, nodeData.isTL);
      }
    } catch (err) {
      logger.warn("err", err);
    }
  }
  try {
    const entries = await fs.readdir(config.mapConnectionPathXml, {
      withFileTypes: true,
    });
    const connectionXmlFilePaths = entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".xml"))
      .map((entry) => `${config.mapConnectionPathXml}/${entry.name}`);
    const contents = await Promise.all(
      connectionXmlFilePaths.map((filePath) => fs.readFile(filePath, "utf-8")),
    );

    // Escape nodeId for regex safety
    const escapedNodeId = nodeId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    // Pattern to find <connection ... tl="nodeId" ... />
    const pattern = new RegExp(
      `<connection\\s+[^>]*tl="${escapedNodeId}"[^>]*/\>`,
      "g",
    );
    const matches = contents.flatMap((content) => content.match(pattern) || []);

    const result = matches.map((tag) => {
      const attrs: any = {};
      const attrRegex = /(\w+)="([^"]+)"/g;
      let match;
      while ((match = attrRegex.exec(tag)) !== null) {
        attrs[match[1]] = match[2];
      }

      return {
        from: attrs.from,
        to: attrs.to,
        fromLane: attrs.fromLane,
        toLane: attrs.toLane,
        tl: attrs.tl,
        linkIndex:
          attrs.linkIndex !== undefined ? parseInt(attrs.linkIndex) : undefined,
      };
    });

    if (result.length > 0) return respond(result);
  } catch (error) {
    logger.warn("Error reading connection XML files:", error);
  }

  try {
    const data = await fs.readFile(
      path.join(config.dataPath, "conn_by_node.json"),
      "utf-8",
    );
    const nodeData = JSON.parse(data)[nodeId];
    return respond(nodeData?.connections ?? [], nodeData?.isTL);
  } catch (error) {
    logger.warn("Error reading connections by node:", error);
    return respond([]);
  }
});
