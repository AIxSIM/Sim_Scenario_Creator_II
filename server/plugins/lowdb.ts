import {
  AgentDB,
  AgentStartAreaDB,
  EventAreaDB,
  ScenarioEventDB,
  ShelterDB,
  ScenarioDB,
} from "../services/lowdb";

export default defineNitroPlugin((nitroApp) => {
  try {
    const agentDB = AgentDB.getInstance();
    const eventDB = EventAreaDB.getInstance();
    const scenarioDB = ScenarioDB.getInstance();
    const scenarioEventDB = ScenarioEventDB.getInstance();
    const shelterDB = ShelterDB.getInstance();
    const agentAreaDB = AgentStartAreaDB.getInstance();

    scenarioEventDB.initialize();

    // 요청 컨텍스트에 데이터베이스 인스턴스 주입
    nitroApp.hooks.hook("request", (event) => {
      event.context.scenarioEventDB = scenarioEventDB;
      event.context.shelterDB = shelterDB;
      event.context.eventAreaDB = eventDB;
      event.context.agentDB = agentDB;
      event.context.scenarioDB = scenarioDB;
      event.context.agentAreaDB = agentAreaDB;
    });
  } catch (err) {
    logger.warn("Error initializing Database Instances:", err);
  }
});
