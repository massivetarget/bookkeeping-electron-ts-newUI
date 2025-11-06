import { AccountService } from "../services/AccountService";
import { EntryService } from "../services/EntryService";
import { LocalStorageService } from "../services/LocalStorageService";

/**
 * DIContainer — async initialization aware.
 * Waits for all services with async init() before exposing them.
 */
export class DIContainer {
  private services = new Map<string, any>();

  constructor() {
    // services that don't depend on async init
    const storage = new LocalStorageService();
    this.services.set("LocalStorageService", storage);
  }

  /** Initialize async services before exposing them */
  async init(): Promise<void> {
    // Create services
    const account = new AccountService();
    // Wait for DB to be ready before continuing
    await this.waitForDb(account);

    const entry = new EntryService(account);
    await this.waitForDb(entry);

    // Register services
    this.services.set("AccountService", account);
    this.services.set("EntryService", entry);
  }

  /** Helper — waits until .db property is available */
  private async waitForDb(service: any) {
    let attempts = 0;
    while (!service["db"] && attempts < 20) {
      await new Promise((r) => setTimeout(r, 100)); // wait 100ms
      attempts++;
    }
    if (!service["db"]) {
      console.warn(`[DIContainer] Warning: DB not ready for ${service.constructor.name}`);
    }
  }

  resolve<T>(key: string): T {
    const instance = this.services.get(key);
    if (!instance) throw new Error(`Service not found: ${key}`);
    return instance;
  }
}
