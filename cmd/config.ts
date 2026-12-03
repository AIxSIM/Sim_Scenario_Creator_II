import path from "path";

let VOLUME_PATH = path.join(process.cwd(), "volume");

if (process.env.VOLUME) {
  VOLUME_PATH = process.env.VOLUME;
}

// console.log("*** VOLUME_PATH: " + VOLUME_PATH + " ***");

const DATA_DIR_PATH = path.join(VOLUME_PATH, "data");
const DB_DIR_PATH = path.join(VOLUME_PATH, "db");
const SCENARIO_DIR_PATH = path.join(VOLUME_PATH, "scenarios");

const dataFilePath = (fileName: string) => path.join(DATA_DIR_PATH, fileName);

const config = {
  volume: VOLUME_PATH,
  dataPath: DATA_DIR_PATH,
  dbPath: DB_DIR_PATH,
  scenarioPath: SCENARIO_DIR_PATH,

  mapLinkPath: path.join(DATA_DIR_PATH, "map", "links"),
  mapNodePath: path.join(DATA_DIR_PATH, "map", "nodes"),

  mapLinkPathXml: path.join(DATA_DIR_PATH, "map_xml", "links"),
  mapNodePathXml: path.join(DATA_DIR_PATH, "map_xml", "nodes"),

  mapConnectionPathXml: path.join(DATA_DIR_PATH, "map_xml", "connections"),
  mapTssPathXml: path.join(DATA_DIR_PATH, "map_xml", "tsss"),

  tempPath: path.join(VOLUME_PATH, "temp"),
  nodeInputFile: dataFilePath("nodes.original.geojson"),
  linkInputFile: dataFilePath("links.original.geojson"),

  // saltTssXmlPath: dataFilePath("tss.xml"),
  // saltConnectionXmlPath: dataFilePath("connection.xml"),
  // saltEdgeXmlPath: dataFilePath("edge.xml"),
  // saltNodeXmlPath: dataFilePath("node.xml"),

  dongsFile: dataFilePath("dong.geojson"),
  sigunguFile: dataFilePath("sigungu.geojson"),
  tlNodeMappingFile: dataFilePath("TL-NODE-Mapping_20250828.csv"),
  nodeOutputFile: dataFilePath("nodes.xml_"),
  linkOutputFile: dataFilePath("edges.xml_"),
  connOutputFile: dataFilePath("connection.xml_"),
  tssOutputFile: dataFilePath("tss.xml_"),
};

export default config;
