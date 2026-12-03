import { BaseDB } from "./basedb";
import { Scenario, CreateScenarioInput } from "./types";

class ScenarioDB extends BaseDB<Scenario> {
  private static instance: ScenarioDB | null = null;

  private constructor() {
    super("scenarios");
  }

  static getInstance(): ScenarioDB {
    if (!ScenarioDB.instance) {
      ScenarioDB.instance = new ScenarioDB();
    }
    return ScenarioDB.instance;
  }

  async createScenario(group: CreateScenarioInput): Promise<Scenario | null> {
    return this.create(group);
  }

  async getScenarios(): Promise<Scenario[]> {
    return this.getAll();
  }

  async getByScenarioId(id: string): Promise<Scenario | undefined> {
    return this.getById(id);
  }

  async updateScenario(
    id: string,
    updates: Partial<Scenario>,
  ): Promise<Scenario | undefined> {
    return this.update(id, updates);
  }

  async deleteScenario(id: string): Promise<boolean> {
    return this.delete(id);
  }
}

export { ScenarioDB };
