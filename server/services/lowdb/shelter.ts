import { AgentDB } from ".";
import { BaseDB } from "./basedb";
import { ScenarioEventDB } from "./scenario_events";
import { Shelter, CreateShelterInput } from "./types";

class ShelterDB extends BaseDB<Shelter> {
  private static instance: ShelterDB | null = null;

  private constructor() {
    super("shelters");
  }

  static getInstance(): ShelterDB {
    if (!ShelterDB.instance) {
      ShelterDB.instance = new ShelterDB();
    }
    return ShelterDB.instance;
  }

  async createShelter(shelter: CreateShelterInput): Promise<Shelter | null> {
    // const scenarioEventDB = ScenarioEventDB.getInstance();
    // const exists = await scenarioEventDB.getById(shelter.projectId);
    // if (!exists) {
    //   console.log(`project[${shelter.projectId}] not found`);
    //   return null;
    // }
    return this.create(shelter);
  }

  async getShelters(): Promise<Shelter[]> {
    return this.getAll();
  }

  async getSheltersByScenarioId(projectId: string): Promise<Shelter[]> {
    const shelters = await this.read();
    return shelters.filter((shelter) => shelter.projectId === projectId);
  }

  async getShelterById(id: string): Promise<Shelter | undefined> {
    return this.getById(id);
  }

  async updateShelter(
    id: string,
    updates: Partial<Shelter>,
  ): Promise<Shelter | undefined> {
    if (updates.projectId) {
      const scenarioEventDB = ScenarioEventDB.getInstance();
      const exists = await scenarioEventDB.getById(updates.projectId);
      if (!exists) {
        return undefined;
      }
    }
    return this.update(id, updates);
  }

  async deleteShelter(id: string): Promise<boolean> {
    // Delete related agents
    const agentDB = AgentDB.getInstance();
    // await agentDB.deleteByShelterId(id);

    return this.delete(id);
  }

  async deleteByProjectId(projectId: string): Promise<void> {
    const shelters = await this.read();
    const filtered = shelters.filter(
      (shelter) => shelter.projectId !== projectId,
    );
    await this.write(filtered);
  }
}

export { ShelterDB };
