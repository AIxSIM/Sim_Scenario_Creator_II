// 서버 기동 시 지도 공간 인덱스를 미리 생성하는 Nitro 플러그인
import { getTree as getEdgeTree } from "~/server/api/edges/index.get";
import { getTree as getNodeTree } from "~/server/api/nodes/index.get";

export default defineNitroPlugin(async () => {
  const startedAt = performance.now();

  await Promise.all([getEdgeTree("xml"), getNodeTree("xml")]);

  const elapsedMs = Math.round(performance.now() - startedAt);
  logger.info(`도로망 공간 인덱스(xml) 초기화 완료. ${elapsedMs}ms 소요.`);
});
