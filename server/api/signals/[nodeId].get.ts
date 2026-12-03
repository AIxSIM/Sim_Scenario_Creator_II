import fs from "fs/promises";
import path from "node:path";

import { getFilePaths } from "~/server/utils/filepath";

import config from "../../../cmd/config";

function normalizePhases(
  phases: any[],
): { state: string; offset: number; duration: number }[] {
  return phases.map((p) => {
    if (typeof p === "string") {
      return { state: p, offset: 0, duration: 90 };
    }
    return {
      state: p.state || "",
      offset: p.offset ?? 0,
      duration: p.duration ?? 90,
    };
  });
}

export default defineEventHandler(async (event) => {
  const nodeId = event.context.params?.nodeId;
  const query = getQuery(event);

  const scenarioId = query?.scenarioId as string;
  const eventId = query?.eventId as string;

  if (!nodeId) {
    throw createError({
      statusCode: 400,
      statusMessage: "Bad Request",
      message: `Node ID is required`,
    });
  }

  const filePaths = getFilePaths(scenarioId, eventId);

  // 1. Try project-specific signals.json (edited via UI)
  if (scenarioId) {
    try {
      const data = await fs.readFile(filePaths.signals, "utf-8");
      const signals = JSON.parse(data);
      if (signals[nodeId]) {
        const result = { ...signals[nodeId] };
        if (result.phases) {
          result.phases = normalizePhases(result.phases);
        }
        return result;
      }
    } catch (err) {
      // Ignore and proceed to XML fallback
      logger.warn("fail to load signal", err);
    }
  }

  // 2. Fallback: read from xml
  let searchPaths: string[];
  let xmlContents: string[];

  try {
    const entries = await fs.readdir(config.mapTssPathXml, {
      withFileTypes: true,
    });
    searchPaths = entries
      .filter((entry) => entry.isFile() && entry.name.endsWith(".xml"))
      .map((entry) => path.join(config.mapTssPathXml, entry.name));
    xmlContents = await Promise.all(
      searchPaths.map((filePath) => fs.readFile(filePath, "utf-8")),
    );
  } catch (err) {
    logger.warn("fail to read tss xml files", err);
    return null;
  }

  for (const [index, xmlContent] of xmlContents.entries()) {
    const xmlFilePath = searchPaths[index];
    try {
      logger.info("read", xmlFilePath);
      // Find trafficSignal block for this nodeId
      const escapedNodeId = nodeId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const signalRegex = new RegExp(
        `<trafficSignal\\s+[^>]*nodeID="${escapedNodeId}"[^>]*>([\\s\\S]*?)</trafficSignal>`,
        "i",
      );
      const match = xmlContent.match(signalRegex);

      if (match && match[0] && match[1]) {
        const signalTag = match[0];
        const innerContent = match[1];

        // Extract crossName if available
        const crossNameMatch = signalTag.match(/crossName="([^"]+)"/i);
        const nodeName = crossNameMatch ? crossNameMatch[1] : "";

        // Prioritize phases inside the first <schedule> tag
        const scheduleMatch = innerContent.match(
          /<schedule[^>]*>([\s\S]*?)<\/schedule>/i,
        );
        const phaseSearchContent = scheduleMatch
          ? scheduleMatch[1]
          : innerContent;

        const phaseRegex = /<phase\s+[^>]*state="([^"]+)"[^>]*\/>/g;
        const phases: string[] = [];
        let phaseMatch;
        while ((phaseMatch = phaseRegex.exec(phaseSearchContent)) !== null) {
          phases.push(phaseMatch[1]);
        }

        if (phases.length > 0) {
          return {
            nodeId,
            nodeName,
            phases: normalizePhases(phases),
            source: xmlFilePath.includes("data") ? "global_xml" : "project_xml",
          };
        }
      }
    } catch (err) {
      // Continue to next path if file not found or error
      logger.warn("fail to handle xml file", err);
    }
  }

  return null;
});
