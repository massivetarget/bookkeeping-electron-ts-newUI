import sqlite3 from "sqlite3";
import { open, Database } from "sqlite";
import * as path from "path";
import { AccountService } from "./AccountService";
import { Entry } from "../models/Entry";

/**
 * EntryService — async SQLite version (no native builds)
 */
export class EntryService {
  private db!: Database;
  private accountService: AccountService;

  constructor(accountService: AccountService) {
    this.accountService = accountService;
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
        CREATE TABLE IF NOT EXISTS entries (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          date TEXT,
          debit TEXT,
          credit TEXT,
          amount REAL,
          particular TEXT
        );
      `);

      console.log("[EntryService] Using DB:", dbPath);
    } catch (err) {
      console.error("[EntryService] init failed:", err);
    }
  }

  /** Get all entries */
  async getAll(): Promise<Entry[]> {
    try {
      return await this.db.all<Entry[]>(
        "SELECT id, date, debit, credit, amount, particular FROM entries ORDER BY id DESC"
      );
    } catch (err) {
      console.error("[EntryService] getAll error:", err);
      return [];
    }
  }

  /** Add entry, auto-create accounts if missing */
  async add(debit: string, credit: string, amount: number, particular: string): Promise<Entry | null> {
    try {
      await this.accountService.add(debit, "Asset");
      await this.accountService.add(credit, "Liability");

      const now = new Date().toISOString().split("T")[0];
      const stmt = await this.db.run(
        "INSERT INTO entries (date, debit, credit, amount, particular) VALUES (?,?,?,?,?)",
        [now, debit, credit, amount, particular]
      );

      return {
        id: stmt.lastID ?? 0,
        date: now,
        debit,
        credit,
        amount,
        particular,
      };
    } catch (err) {
      console.error("[EntryService] add error:", err);
      return null;
    }
  }
}
