import { BaseDB } from "./basedb";
import { ScenarioEventDB } from "./scenario_events";
import { AgentStartArea, CreateAgentStartAreaInput } from "./types";

class AgentStartAreaDB extends BaseDB<AgentStartArea> {
  private static instance: AgentStartAreaDB | null = null;

  private constructor() {
    super("agentstartareas");
  }

  static getInstance(): AgentStartAreaDB {
    if (!AgentStartAreaDB.instance) {
      AgentStartAreaDB.instance = new AgentStartAreaDB();
    }
    return AgentStartAreaDB.instance;
  }

  async createAgentStartArea(
    area: CreateAgentStartAreaInput,
  ): Promise<AgentStartArea | null> {
    const scenarioEventDB = ScenarioEventDB.getInstance();
    const projectExists = await scenarioEventDB.getById(area.projectId);
    if (!projectExists) {
      console.log(`project[${area.projectId}}] not found`);
      return null;
    }
    return this.create(area);
  }

  async getAgentStartAreas(): Promise<AgentStartArea[]> {
    return this.getAll();
  }

  async getAgentStartAreasByScenarioId(
    projectId: string,
  ): Promise<AgentStartArea[]> {
    const areas = await this.read();
    return areas.filter((area: any) => area.projectId === projectId);
  }

  async getAgentStartAreaById(id: string): Promise<AgentStartArea | undefined> {
    return this.getById(id);
  }

  async updateAgentStartArea(
    id: string,
    updates: Partial<AgentStartArea>,
  ): Promise<AgentStartArea | undefined> {
    if (updates.projectId) {
      const scenarioEventDB = ScenarioEventDB.getInstance();
      const projectExists = await scenarioEventDB.getById(updates.projectId);
      if (!projectExists) {
        return undefined;
      }
    }
    return this.update(id, updates);
  }

  async deleteAgentStartArea(id: string): Promise<boolean> {
    console.log("**** delete agentStartArea", id);
    return this.delete(id);
  }

  async deleteByProjectId(projectId: string): Promise<void> {
    const areas = await this.read();
    const filtered = areas.filter((area: any) => area.projectId !== projectId);
    await this.write(filtered);
  }
}

export { AgentStartAreaDB };
