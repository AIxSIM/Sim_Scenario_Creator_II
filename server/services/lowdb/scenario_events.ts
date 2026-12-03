import { BaseDB } from "./basedb";
import { ScenarioEvent, CreateScenarioEventInput } from "./types";

class ScenarioEventDB extends BaseDB<ScenarioEvent> {
  private static instance: ScenarioEventDB | null = null;

  private constructor() {
    super("scenario_events");
  }

  static getInstance(): ScenarioEventDB {
    if (!ScenarioEventDB.instance) {
      ScenarioEventDB.instance = new ScenarioEventDB();
    }
    return ScenarioEventDB.instance;
  }

  async createScenarioEvent(
    createDto: CreateScenarioEventInput,
    isCopyMode = false,
  ): Promise<ScenarioEvent> {
    // 복제모드에서는 기존 이벤트 내용을 그대로 사용한다.
    // id 를 새로 생성하지 않는다.
    if (isCopyMode) {
      const items = await this.read();
      const newItem = {
        ...createDto,
        created: new Date().toISOString(),
      } as ScenarioEvent;
      items.push(newItem);
      await this.write(items);
      return newItem;
    }
    console.log("create new scenario event", createDto);
    return this.create(createDto);
  }

  async getByScenarioId(scenarioId: string): Promise<ScenarioEvent[]> {
    return (await this.getAll()).filter(
      (item) => item.scenarioId === scenarioId,
    );
  }

  async getEventById(id: string): Promise<ScenarioEvent | undefined> {
    return this.getById(id);
  }

  async updateEvent(
    scenarioId: string,
    eventId: string,
    updates: Partial<ScenarioEvent>,
  ): Promise<ScenarioEvent | undefined> {
    // return this.update(eventId, updates);

    const items = await this.read();
    const item = items.find(
      (item: any) => item.scenarioId === scenarioId && item.id === eventId,
    );
    if (item) {
      Object.assign(item, { ...updates, id: eventId });
      await this.write(items);
      return item;
    }
    return undefined;
  }

  async deleteScenarioEvent(
    scenarioId: string,
    eventId: string,
  ): Promise<boolean> {
    return this.deleteWithScenarioId(scenarioId, eventId);
  }
}

export { ScenarioEventDB };
