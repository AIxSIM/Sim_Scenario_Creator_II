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

/**
 * SALT 시뮬레이터용 XML 파일을 생성한다.
 * @param geoJsonData
 * @returns
 */
function generateXML(geoJsonData: any): string {
  const xmlHeader = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  const xmlRoot =
    '<edges xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:noNamespaceSchemaLocation="http://sumo.dlr.de/xsd/edges_file.xsd">\n';

  let xmlContent = xmlHeader + xmlRoot;

  for (const feature of geoJsonData.features) {
    const props = feature.properties;
    const coordinates = feature.geometry.coordinates;

    // Convert speed from km/h to m/s
    // const speedMps = convertSpeedToMps(props.MAX_SPD);

    // Format coordinates
    // console.log(coordinates);
    const shape = formatCoordinates(coordinates);

    // const shape = coordinates[0];
    // const x = shape[0].map((coor: any) => {
    //   return coor;
    // });
    // console.log(props.ADM_CD);
    // console.log(shape);

    // Generate edge element
    const edgeElement = `  <edge id="${props.LINK_ID}" from="${
      props.F_NODE
    }" to="${props.T_NODE}" priority="0" numLanes="${
      props.LANES || 1
    }" speed="${props.MAX_SPD}" shape="${shape}" dong_cd="${
      props.ADM_CD
    }" edge_len="${Math.round(
      props.LENGTH,
    )}" left_pocket="-1" right_pocket="-1" blanest="0"/>\n`;

    xmlContent += edgeElement;
  }

  xmlContent += "</edges>";

  return xmlContent;
}

export { generateXML };
