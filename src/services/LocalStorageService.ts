import { IStorage } from "../interfaces/IStorage";
import * as fs from "fs";
import * as path from "path";

export class LocalStorageService implements IStorage {
  private file: string;
  private store: any = {};

  constructor() {
    this.file = path.join(__dirname, "..", "..", "storage.json");
    try {
      if (fs.existsSync(this.file)) {
        const raw = fs.readFileSync(this.file, "utf8");
        this.store = JSON.parse(raw || "{}");
      } else {
        fs.writeFileSync(this.file, JSON.stringify({}), "utf8");
        this.store = {};
      }
    } catch (e) {
      console.error("LocalStorage init error", e);
      this.store = {};
    }
  }

  get(key: string) {
    return this.store[key];
  }

  set(key: string, value: any) {
    this.store[key] = value;
    try { fs.writeFileSync(this.file, JSON.stringify(this.store, null, 2), "utf8"); } catch(e){ console.error(e); }
  }
}
