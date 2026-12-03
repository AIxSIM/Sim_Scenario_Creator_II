import { BaseDB } from "./basedb";
import { ScenarioEventDB } from "./scenario_events";
import { CreateEventInput, Event } from "./types";

class EventAreaDB extends BaseDB<Event> {
  private static instance: EventAreaDB | null = null;

  private constructor() {
    super("eventareas");
  }

  static getInstance(): EventAreaDB {
    if (!EventAreaDB.instance) {
      EventAreaDB.instance = new EventAreaDB();
    }
    return EventAreaDB.instance;
  }

  async createEvent(event: CreateEventInput): Promise<Event | null> {
    // const scenarioEventDB = ScenarioEventDB.getInstance();
    // const exists = await scenarioEventDB.getById(event.projectId);
    // if (!exists) {
    //   console.log(`project[${event.projectId}}] not found`);
    //   return null;
    // }
    return this.create(event);
  }

  async getEvents(): Promise<Event[]> {
    return this.getAll();
  }

  async getEventsByScenarioId(projectId: string): Promise<Event[]> {
    const events = await this.read();
    return events.filter((event: any) => event.projectId === projectId);
  }

  async getEventById(id: string): Promise<Event | undefined> {
    return this.getById(id);
  }

  async updateEvent(
    id: string,
    updates: Partial<Event>,
  ): Promise<Event | undefined> {
    // if (updates.projectId) {
    //   const scenarioEventDB = ScenarioEventDB.getInstance();
    //   const exists = await scenarioEventDB.getById(updates.projectId);
    //   if (!exists) {
    //     return undefined;
    //   }
    // }
    return this.update(id, updates);
  }

  async deleteEvent(id: string): Promise<boolean> {
    console.log("**** delete", id);
    return this.delete(id);
  }

  async deleteByProjectId(projectId: string): Promise<void> {
    const events = await this.read();
    const filtered = events.filter(
      (event: any) => event.projectId !== projectId,
    );
    await this.write(filtered);
  }
}

export { EventAreaDB };
