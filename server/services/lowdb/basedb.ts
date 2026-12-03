import { JSONFile } from "lowdb/node";
import { Low } from "lowdb";
import { join } from "path";

import { Data } from "./types";
import config from "~/cmd/config";

abstract class BaseDB<T> {
  protected db: Low<Data>;
  protected table: keyof Data;

  constructor(table: keyof Data) {
    this.table = table;
    // const file = join(process.cwd(), "volume", "db", `${table}.json`);
    const file = join(config.dbPath, `${table}.json`);

    const adapter = new JSONFile<Data>(file);
    this.db = new Low<Data>(adapter, {
      scenario_events: [],
      scenarios: [],
      shelters: [],
      eventareas: [],
      agentstartareas: [],
      agents: [],
      roads: [],
    });
    logger.info(`👌 Init Database: ${table}.json`);
  }

  async initialize() {
    try {
      await this.db.read();
      this.db.data = this.db.data || {
        scenario_events: [],
        scenarios: [],
        shelters: [],
        eventareas: [],
        agentstartareas: [],
        agents: [],
        roads: [],
      };
      await this.db.write();
    } catch (err) {
      console.log(err);
    }
  }

  protected async read(): Promise<T[]> {
    await this.db.read();
    return this.db.data![this.table] as T[];
  }

  protected async write(data: T[]): Promise<void> {
    this.db.data![this.table] = data as any;
    await this.db.write();
  }

  async create(item: Omit<T, "id" | "created">): Promise<T> {
    const items = await this.read();
    const newItem = {
      ...item,
      id: crypto.randomUUID(),
      created: new Date().toISOString(),
    } as T;
    items.push(newItem);
    await this.write(items);
    return newItem;
  }

  async getAll(): Promise<T[]> {
    return this.read();
  }

  async getById(id: string): Promise<T | undefined> {
    const items = await this.read();
    return items.find((item: any) => item.id === id);
  }

  async update(id: string, updates: Partial<T>): Promise<T | undefined> {
    const items = await this.read();
    const item = items.find((item: any) => item.id === id);
    if (item) {
      Object.assign(item, { ...updates, id });
      await this.write(items);
      return item;
    }
    return undefined;
  }

  async updateWidthScenarioId(
    scenarioId: string,
    id: string,
    updates: Partial<T>,
  ): Promise<T | undefined> {
    const items = await this.read();
    const item = items.find(
      (item: any) => item.scenarioId === scenarioId && item.id === id,
    );
    if (item) {
      Object.assign(item, { ...updates, id });
      await this.write(items);
      return item;
    }
    return undefined;
  }

  async delete(id: string): Promise<boolean> {
    const items = await this.read();
    const initialLength = items.length;
    const filtered = items.filter((item: any) => item.id !== id);
    if (filtered.length < initialLength) {
      await this.write(filtered);
      return true;
    }
    return false;
  }

  async deleteWithScenarioId(scenarioId: string, id: string): Promise<boolean> {
    console.log("delete", scenarioId, id);
    const items = await this.read();
    const initialLength = items.length;
    const filtered = items.filter(
      (item: any) => !(item.scenarioId === scenarioId && item.id === id),
    );
    if (filtered.length < initialLength) {
      await this.write(filtered);
      return true;
    }
    return false;
  }
}

export { BaseDB };
