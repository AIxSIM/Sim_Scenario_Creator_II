#!/usr/bin/env node

// Edge related interfaces

// Node related interfaces

interface GeoJSONData {
  type: "FeatureCollection";
  name?: string;
  features: any[];
}

function formatCoordinates(coordinates: number[][][]): string {
  // Extract coordinates from MultiLineString and format as "x,y x,y ..."
  const points: string[] = [];

  for (const lineString of coordinates) {
    for (const coord of lineString) {
      const [lon, lat] = coord;
      points.push(`${lon.toFixed(6)},${lat.toFixed(6)}`);
    }
  }

  return points.join(" ");
}

function generateXML(features: any[]): string {
  const xmlHeader = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const xmlRoot =
    '<nodes xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://sumo.dlr.de/xsd/nodes_file.xsd">\n';

  let xmlContent = xmlHeader + xmlRoot;

  for (const feature of features) {
    const props = feature.properties;
    const coordinates = feature.geometry.coordinates;

    const nodeType = feature.properties.NODE_TYPE;
    const isTL = feature.properties.IS_TL;

    // const nodeTypeStr = nodeType === "101" ? "traffic_light" : "priority";
    const nodeTypeStr = isTL ? "traffic_light" : "priority";

    if (isTL) {
      // console.log("real traffic light");
    }

    const [lon, lat] = coordinates;

    // Generate node element

    if (nodeTypeStr === "traffic_light") {
      const nodeElement = `  <node id="${props.NODE_ID}" x="${lon.toFixed(
        5,
      )}" y="${lat.toFixed(5)}" z="0.0" type="${nodeTypeStr}" tl="${
        props.NODE_ID
      }" radius="1.5" keepClear="true" dong_cd="${
        props.DONG_CD || props.ADM_CD
      }"/>\n`;

      xmlContent += nodeElement;
    } else {
      const nodeElement = `  <node id="${props.NODE_ID}" x="${lon.toFixed(
        5,
      )}" y="${lat.toFixed(
        5,
      )}" z="0.0" type="${nodeTypeStr}" radius="1.5" keepClear="true" dong_cd="${
        props.DONG_CD || props.ADM_CD
      }"/>\n`;

      xmlContent += nodeElement;
    }
  }

  xmlContent += "</nodes>";

  return xmlContent;
}

export { generateXML };
