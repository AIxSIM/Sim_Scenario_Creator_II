import { ScenarioEventDB } from "../services/lowdb";

declare module "h3" {
  interface H3EventContext {
    ScenarioEventDB: ScenarioEventDB;
  }
}
