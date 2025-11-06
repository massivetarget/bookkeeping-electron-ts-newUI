import sqlite3 from "sqlite3";
import { open, Database } from "sqlite";
import * as path from "path";
import { Account } from "../models/Account";

/**
 * AccountService — async version using sqlite & sqlite3.
 * Works without any native rebuilds.
 */
export class AccountService {
  private db!: Database;

  constructor() {
    this.init();
  }

  private async init() {
    try {
      const dbPath = path.join(process.cwd(), "bookkeeping.sqlite");
      this.db = await open({
        filename: dbPath,
        driver: sqlite3.Database,
      });

      await this.db.exec(`
        CREATE TABLE IF NOT EXISTS accounts (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE,
          type TEXT
        );
      `);

      console.log("[AccountService] Using DB:", dbPath);
    } catch (err) {
      console.error("[AccountService] init failed:", err);
    }
  }

  async getAll(): Promise<Account[]> {
    try {
      return await this.db.all<Account[]>("SELECT id, name, type FROM accounts ORDER BY name");
    } catch (err) {
      console.error("[AccountService] getAll error:", err);
      return [];
    }
  }

  async add(name: string, type: string): Promise<Account | null> {
    try {
      await this.db.run("INSERT OR IGNORE INTO accounts (name, type) VALUES (?, ?)", [name, type]);
      const row = await this.db.get<Account>("SELECT id, name, type FROM accounts WHERE name = ?", [name]);
      return row ?? null; // ✅ convert undefined → null
    } catch (err) {
      console.error("[AccountService] add error:", err);
      return null;
    }
  }

  async findByName(name: string): Promise<Account | null> {
    try {
      const row = await this.db.get<Account>("SELECT id, name, type FROM accounts WHERE name = ?", [name]);
      return row ?? null; // ✅ convert undefined → null
    } catch (err) {
      console.error("[AccountService] findByName error:", err);
      return null;
    }
  }
}
