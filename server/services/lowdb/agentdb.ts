import { BaseDB } from "./basedb";
import { ShelterDB } from ".";
import { ScenarioEventDB } from "./scenario_events";
import { Agent } from "./types";

class AgentDB extends BaseDB<Agent> {
  private static instance: AgentDB | null = null;

  private constructor() {
    super("agents");
  }

  static getInstance(): AgentDB {
    if (!AgentDB.instance) {
      AgentDB.instance = new AgentDB();
    }
    return AgentDB.instance;
  }

  // async createAgent(agent: CreateAgentInput): Promise<Agent | null> {
  async createAgent(agent: any): Promise<any | null> {
    // if (agent.projectId) {
    //   const scenarioEventDB = ScenarioEventDB.getInstance();
    //   const projectExists = await scenarioEventDB.getById(agent.projectId);
    //   if (!projectExists) {
    //     return null;
    //   }
    // }
    // if (agent.shelterId) {
    //   const shelterDB = ShelterDB.getInstance();
    //   const shelterExists = await shelterDB.getById(agent.shelterId);
    //   if (!shelterExists) {
    //     return null;
    //   }
    // }
    return this.create(agent);
  }

  async getAgents(): Promise<Agent[]> {
    return this.getAll();
  }

  async getByScenarioId(scenarioId: string): Promise<Agent[]> {
    const agents = await this.read();
    return agents.filter((agent) => agent.scenarioId === scenarioId);
  }

  // async getAgentsByShelterId(shelterId: string): Promise<Agent[]> {
  //   const agents = await this.read();
  //   return agents.filter((agent) => agent.shelterId === shelterId);
  // }

  async getAgentById(id: string): Promise<Agent | undefined> {
    return this.getById(id);
  }

  async updateAgent(
    id: string,
    updates: Partial<Agent>,
  ): Promise<Agent | undefined> {
    // if (updates.projectId) {
    //   const scenarioEventDB = ScenarioEventDB.getInstance();
    //   const projectExists = await scenarioEventDB.getById(updates.projectId);
    //   if (!projectExists) {
    //     return undefined;
    //   }
    // }
    // if (updates.shelterId) {
    //   const shelterDB = ShelterDB.getInstance();
    //   const shelterExists = await shelterDB.getById(updates.shelterId);
    //   if (!shelterExists) {
    //     return undefined;
    //   }
    // }
    return this.update(id, updates);
  }

  async deleteAgent(id: string): Promise<boolean> {
    return this.delete(id);
  }

  async deleteByProjectId(scenarioId: string): Promise<void> {
    const agents = await this.read();
    const filtered = agents.filter((agent) => agent.scenarioId !== scenarioId);
    await this.write(filtered);
  }

  // async deleteByShelterId(shelterId: string): Promise<void> {
  //   const agents = await this.read();
  //   const filtered = agents.filter((agent) => agent.shelterId !== shelterId);
  //   await this.write(filtered);
  // }
}

export { AgentDB };
