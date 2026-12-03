import path from "path";
import fs from "fs/promises";
import { readFile, readdir } from "node:fs/promises";
import JSZip from "jszip";

import {
  mergeNode,
  mergeEdge,
  mergeConnections,
  mergeTss,
  mergeAgent,
} from "~/cmd/netmerge";
import {
  generateOnewayEvent,
  generateAccessControlEvent,
  generateUturnEvent,
} from "~/cmd/events";

import type { SaltEventTarget, SaltUturnConnection } from "~/cmd/events";

async function isExists(path: string) {
  try {
    const accessControlStats = await fs.stat(path);
    if (accessControlStats.isFile()) {
      return true;
    }
  } catch (error) {
    // if ((error as NodeJS.ErrnoException).code === "ENOENT") {
    //   console.log(`accessControls file does not exist: ${accessControls}`);
    // } else {
    //   console.error(
    //     `Error checking accessControls file: ${accessControls}`,
    //     error,
    //   );
    // }
    return false;
  }
  return false;
}

const IS_DEBUG = false;

// import path from "path";
/**
 * SALT 용 입력파일들을 생성 및 반환
 * 특정 시나리오를 구성하는 모든 시나리오 이벤트 목록을 사용해서 생성한다.
 */
export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { scenarioId } = body;

  if (!scenarioId) {
    throw createError({
      statusCode: 400,
      statusMessage: `scenario is required`,
    });
  }

  const outputDir = path.join(getScenarioDir(scenarioId), "output");

  try {
    await fs.mkdir(outputDir, { recursive: true });
  } catch (err) {
    throw createError({
      statusCode: 500,
      statusMessage: `fail to create output directory for ${scenarioId}`,
    });
  }

  const events =
    await event.context.scenarioEventDB.getByScenarioId(scenarioId);
  const scenario = await event.context.scenarioDB.getByScenarioId(scenarioId);
  const agents = await event.context.agentDB.getByScenarioId(scenarioId);
  const shelters =
    await event.context.shelterDB.getSheltersByScenarioId(scenarioId);

  console.log(scenario);

  if (IS_DEBUG) {
    if (scenario) {
      const regions = scenario.regions?.map((data: any) => data.code);
      console.log("regions:", regions);
    }
    const zip = new JSZip();
    return zip.generateAsync({ type: "nodebuffer" });
  }

  const outputEventsXmlPath = path.join(outputDir, "events.xml");
  const outputNodeXmlPath = path.join(outputDir, "node.xml");
  const outputEdgeXmlPath = path.join(outputDir, "edge.xml");
  const outputConnectionXmlPath = path.join(outputDir, "connection.xml");
  const outputTssXmlPath = path.join(outputDir, "tss.xml");
  const outputAgentPath = path.join(outputDir);

  try {
    await generateEventXml(
      scenarioId,
      events,
      scenario?.startDate ?? events[0]?.startTime ?? "",
      outputEventsXmlPath,
    );

    const regions = scenario?.regions?.map((data: any) => data.code) ?? [];
    const nodeIds = await mergeNode(scenarioId, outputNodeXmlPath, regions);
    await mergeEdge(scenarioId, outputEdgeXmlPath, regions);
    await mergeConnections(scenarioId, outputConnectionXmlPath);
    await mergeTss(scenarioId, outputTssXmlPath, nodeIds);
    await mergeAgent(agents, shelters, scenarioId, outputAgentPath);
    logger.info("Build SALT scenario files successfully...😁");

    const archive = await createOutputArchive(outputDir);
    setHeader(event, "Content-Type", "application/zip");
    setHeader(
      event,
      "Content-Disposition",
      `attachment; filename="${scenarioId}.zip"`,
    );
    return archive;
  } catch (err) {
    logger.warn("fail to generate salt input files", err);
    throw createError({
      statusCode: 500,
      statusMessage: `fail to generate SALT input files for ${scenarioId}`,
    });
  }
});

async function generateEventXml(
  scenarioId: string,
  events: any[],
  scenarioStartTime: string,
  exportPath: string,
) {
  const xmlLines = [
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`,
    "<events>",
  ];

  let targetId = 0;
  let eventId = 0;
  for (const [index, event] of events.entries()) {
    const begin = convertDateTimeToSeconds(event.startTime, scenarioStartTime);
    const end = convertDateTimeToSeconds(event.endTime, scenarioStartTime);
    xmlLines.push(
      `  <event id="event_${index}" begin="${begin}" end="${end}">`,
    );
    const { accessControls, oneway, uturn } = getFilePaths(
      scenarioId,
      event.id,
    );
    if (await isExists(accessControls)) {
      const targets = await generateAccessControlEvent(scenarioId, event.id);
      xmlLines.push(
        ...targets.map((target, j) =>
          saltControlledEdgeToXml(target, targetId++),
        ),
      );
    }
    if (await isExists(oneway)) {
      const targets = await generateOnewayEvent(scenarioId, event.id);
      xmlLines.push(
        ...targets.map((target, j) =>
          saltControlledEdgeToXml(target, targetId++),
        ),
      );
    }
    if (await isExists(uturn)) {
      const connections = await generateUturnEvent(scenarioId, event.id);
      xmlLines.push(
        ...connections.map((connection) =>
          saltUturnEdgeToXml(connection, targetId++),
        ),
      );
    }
    xmlLines.push("  </event>");
  }

  xmlLines.push("</events>", "");
  await fs.writeFile(exportPath, xmlLines.join("\n"), "utf8");
}

function convertDateTimeToSeconds(
  dateTime: string,
  scenarioStartTime: string,
): number {
  const [date, time] = dateTime.split("T");
  const scenarioDate = scenarioStartTime.split("T")[0];
  const elapsedDays =
    (Date.parse(`${date}T00:00:00Z`) -
      Date.parse(`${scenarioDate}T00:00:00Z`)) /
    86_400_000;
  const [hours, minutes, seconds = 0] = time.split(":").map(Number);

  return elapsedDays * 86_400 + hours * 3_600 + minutes * 60 + seconds;
}

function saltControlledEdgeToXml(target: SaltEventTarget, id: number): string {
  const capacity =
    target.capacity === undefined ? "" : ` capacity="${target.capacity}"`;
  return `    <target id="${id}" state="${target.state}" edges="${target.edges}"${capacity}/>`;
}

function saltUturnEdgeToXml(
  connection: SaltUturnConnection,
  eventId: number,
): string {
  return `    <target id="${eventId}" state="addoncon" from="${connection.from}" to="${connection.to}" fromLane="${connection.fromLane}" toLane="${connection.toLane}"/>`;
}

async function createOutputArchive(outputDir: string) {
  const zip = new JSZip();

  async function addFiles(directory: string) {
    const entries = await readdir(directory, { withFileTypes: true });

    for (const entry of entries) {
      const filePath = path.join(directory, entry.name);

      if (entry.isDirectory()) {
        await addFiles(filePath);
        continue;
      }

      if (entry.isFile()) {
        const archivePath = path
          .relative(outputDir, filePath)
          .replaceAll(path.sep, "/");
        zip.file(archivePath, Uint8Array.from(await readFile(filePath)));
      }
    }
  }

  await addFiles(outputDir);
  return zip.generateAsync({ type: "nodebuffer" });
}
