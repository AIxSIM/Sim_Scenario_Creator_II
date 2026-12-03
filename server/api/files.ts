import mongoose from "mongoose";

import path from "path";

import unzipper from "unzipper";

import { read } from "../utils/shp";
import { insertBulk } from "../utils/mongo";

// import { generate } from "../../connector/generate";

async function storeUploadedFile(mapId: string, files: File[]) {
  const fileNames = [];

  for (const file of files) {
    await storeFileLocally(
      file, // the file object
      file.name.substring(0, file.name.lastIndexOf(".")),
      "/" + mapId, // 파일저장 경로
    );
    fileNames.push(file.name);
  }
  return fileNames;
}

async function extractZipFile(config: any, mapId: string, fileNames: string[]) {
  const mapDir = path.join(config.fileStorageMount, mapId);

  const zipFilePath = path.join(mapDir, fileNames[0]);

  const directory = await unzipper.Open.file(zipFilePath);

  await directory.extract({ path: mapDir });

  const filesExtracted = directory.files.map((file: any) => file.path);

  const isNode = (text: string) =>
    text.startsWith("NODE") || text.startsWith("node");
  const isLink = (text: string) =>
    text.startsWith("LINK") || text.startsWith("link");

  const nodeShp = filesExtracted.find(
    (file: any) => isNode(file) && file.includes(".shp"),
  );
  const nodeDbf = filesExtracted.find(
    (file: any) => isNode(file) && file.includes(".dbf"),
  );
  const linkShp = filesExtracted.find(
    (file: any) => isLink(file) && file.includes(".shp"),
  );
  const linkDbf = filesExtracted.find(
    (file: any) => isLink(file) && file.includes(".dbf"),
  );

  return {
    mapDir,
    nodeShp,
    nodeDbf,
    linkShp,
    linkDbf,
  };
}

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig();

  const { mapId, files } = await readBody<{
    files: File[];
    mapId: string;
    projectId: string;
  }>(event);

  if (files.length > 1) {
    throw createError({
      statusCode: 400,
      message: "파일은 2개 이상 업로드 할 수 없습니다.",
      statusMessage: "Bad Request",
    });
  }

  const fileNames = await storeUploadedFile(mapId, files);

  const { mapDir, nodeShp, nodeDbf, linkShp, linkDbf } = await extractZipFile(
    config,
    mapId,
    fileNames,
  );

  await insert(mapId, "nodes", "NODE_ID", nodeShp, nodeDbf, mapDir);
  await insert(mapId, "edges", "LINK_ID", linkShp, linkDbf, mapDir);

  // const edges = await Edge.find({ mapId: mapId, projectId: null, envId: null });
  // const nodes = await Node.find({ mapId: mapId, projectId: null, envId: null });

  // await generate({ mapId, projectId: null, envId: null }, nodes, edges);

  console.log("*** look at me ***");
  console.log("if you read this message check me please - server/api/files.ts");

  return {
    success: true,
  };
});

async function insert(
  mapId: string,
  collectionName: string,
  idKey: string,
  shp: string,
  dbf: string,
  dir: string,
) {
  const geoJson = await read(
    `${dir}/${shp}`, // must be 'shp' file
    `${dir}/${dbf}`, // must be 'dbf' file
    null,
  );

  const { db } = mongoose.connection;

  // delete all existing nodes or edges by mapId
  //
  await db?.collection(collectionName).deleteMany({
    mapId,
    projectId: null,
    envId: null,
  });

  const collection = db?.collection(collectionName);
  if (!collection) {
    return {
      success: false,
    };
  }

  await insertBulk(
    collection,
    geoJson.features.map((feature: any) => {
      const id = feature.properties[idKey];
      return {
        mapId: mapId,
        projectId: null,
        envId: null,
        id: id,
        ...feature,
      };
    }),
  );
}

interface File {
  name: string;
  content: string;
  size: string;
  lastModified: string;
  type: string;
}
