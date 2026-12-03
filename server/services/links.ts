import { LinkConverter } from "~/server/utils/converter";

function columns(knex: any) {
  return [
    "EDGE.ID as ID",
    "EDGE.FROM_NODE as FROM_NODE",
    "EDGE.TO_NODE as TO_NODE",
    "EDGE.PRIORITY as PRIORITY",
    "EDGE.NUMLANES as NUMLANES",
    "EDGE.SPEED as SPEED",
    "EDGE.SPREADTYPE as SPREADTYPE",
    "EDGE.SGG_CD as SGG_CD",
    "EDGE.DONG_CD as DONG_CD",
    knex.raw("ST_AsText(EDGE.SHAPE) as SHAPE"),
    "EDGE.EDGE_LEN as EDGE_LEN",
    "EDGE.POCKET_TYPE as POCKET_TYPE",
    "EDGE.LEFT_POCKET as LEFT_POCKET",
    "EDGE.RIGHT_POCKET as RIGHT_POCKET",
  ];
}

async function incomingEdges(
  knex: any,
  latitude: number,
  longitude: number,
  radius: number
) {
  // const radiusMeters = unit === "km" ? distance * 1000 : distance;
  const centerPointWKT = `POINT(${latitude} ${longitude})`;
  let queryBuilder = knex("edge").select(...columns(knex));

  // this.queryBuilder = this.Selects(...LinkRepository.COLUMNS)
  queryBuilder
    .leftJoin("NODE", "NODE.ID", "EDGE.TO_NODE")
    .whereRaw(
      `
        ST_Intersects(
          EDGE.SHAPE,
          ST_Buffer(ST_GeomFromText(?, 4326), ?)
        )
        AND NOT ST_Within(
          EDGE.SHAPE,
          ST_Buffer(ST_GeomFromText(?, 4326), ?)
        )
      `,
      [centerPointWKT, radius, centerPointWKT, radius]
    )
    .andWhereRaw(
      `ST_Distance_Sphere(NODE.SHAPE, ST_GeomFromText(?, 4326)) < ?`,
      [centerPointWKT, radius]
    );

  const linkConverter = new LinkConverter();
  const edges = await queryBuilder;
  return linkConverter.toFeatures(edges);
}

async function selectsBySiguCds(knex: any, ...siguCds: string[]) {
  let queryBuilder = knex("edge").select(...columns(knex));

  for (const siguCd of siguCds) {
    queryBuilder = queryBuilder.orWhereRaw(
      "FLOOR(DONG_CD / 1000) = ?",
      Number(siguCd)
    );
  }
  const linkConverter = new LinkConverter();
  const edges = await queryBuilder;
  const e2 = edges.filter((edge: any) => {
    // return edge.NUMLANES >= 2;
    return true;
  });
  return linkConverter.toFeatures(e2);
}

export { incomingEdges, selectsBySiguCds };
