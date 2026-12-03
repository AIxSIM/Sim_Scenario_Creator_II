import * as fs from "fs";
import * as path from "path";

interface GeoJSON {
  type: string;
  features: Array<{
    type: string;
    geometry: {
      type: string;
      coordinates: number[] | number[][] | number[][][];
    };
    properties: Record<string, any>;
  }>;
}
const getPath = (fileName: string) => {
  return path.join(__dirname, fileName);
};
async function readGeoJSON(filePath: string): Promise<GeoJSON | null> {
  try {
    const data = await fs.promises.readFile(filePath, "utf-8");
    const parsedData: GeoJSON = JSON.parse(data);
    return parsedData;
  } catch (error) {
    console.error("Error reading or parsing GeoJSON file:", error);
    return null;
  }
}
async function writeXml(filePath: string, data: string): Promise<void> {
  try {
    await fs.promises.writeFile(filePath, data, "utf-8");
    console.log(`XML data written to ${filePath}`);
  } catch (error) {
    console.error("Error writing XML file:", error);
  }
}
function toSaltEdges(features: any[]) {
  const lines = [
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`,
    `<edges xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://sumo.dlr.de/xsd/edges_file.xsd">`,
  ];
  features.forEach((feature) => {
    const properties = feature.properties;
    const coordinates = feature.geometry.coordinates[0];

    // Assuming MultiLineString and taking the first LineString

    const shape = coordinates
      .map((coord: number[]) => `${coord[0]},${coord[1]}`)
      .join(" ");
    const edgeLine = `  <edge id="${properties.LINK_ID}" from="${properties.F_NODE}" to="${properties.T_NODE}" priority="0" numLanes="${properties.LANES}" speed="${properties.MAX_SPD}.0" shape="${shape}" left_pocket="-1" right_pocket="-1" blanest="0"/>`;
    lines.push(edgeLine);
  });
  lines.push(`</edges>`);
  return lines.join("\n");
}
(async () => {
  const inputGeoJSONPath = getPath("input_link_sample.geojson");
  const outputXMLPath = getPath("output_links.xml");
  const linkGeoJSON = await readGeoJSON(inputGeoJSONPath);
  if (linkGeoJSON && linkGeoJSON.features) {
    const edgesXml = toSaltEdges(linkGeoJSON.features);
    await writeXml(outputXMLPath, edgesXml);
  } else {
    console.error("No features found in the input GeoJSON file.");
  }
})();
