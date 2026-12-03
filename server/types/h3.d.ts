import {
  AgentDB,
  EventAreaDB,
  ScenarioDB,
  ScenarioEventDB,
  ShelterDB,
} from "../services/lowdb";
declare module "h3" {
  interface H3EventContext {
    agentDB: AgentDB;
    eventAreaDB: EventAreaDB;
    scenarioEventDB: ScenarioEventDB;
    scenarioDB: ScenarioDB;
    shelterDB: ShelterDB;
  }
}

export {};
