import { contextBridge } from "electron";
import { DIContainer } from "./core/DIContainer";
import { AccountService } from "./services/AccountService";
import { EntryService } from "./services/EntryService";
import { LocalStorageService } from "./services/LocalStorageService";

(async () => {
  const container = new DIContainer();
  await container.init(); // ✅ Wait for DBs to initialize

  // Explicitly type resolved services
  const accountService = container.resolve<AccountService>("AccountService");
  const entryService = container.resolve<EntryService>("EntryService");
  const storageService = container.resolve<LocalStorageService>("LocalStorageService");

  // Expose safe APIs to renderer
  contextBridge.exposeInMainWorld("services", {
    AccountService: {
      getAll: async () => await accountService.getAll(),
      add: async (name: string, type: string) => await accountService.add(name, type),
    },
    EntryService: {
      getAll: async () => await entryService.getAll(),
      add: async (debit: string, credit: string, amount: number, particular: string) =>
        await entryService.add(debit, credit, amount, particular),
    },
    StorageService: {
      get: (key: string) => storageService.get(key),
      set: (key: string, value: any) => storageService.set(key, value),
    },
  });

  console.log("[preload] ✅ DIContainer initialized and services exposed");
})();



/* // src/preload.ts
import { contextBridge } from "electron";
import * as path from "path";

// Require DIContainer in a path-robust way so compiled preload can load it reliably
const diPath = path.join(__dirname, "core", "DIContainer.js");
let DIContainerClass: any;
try {
  // use require at runtime with absolute path
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  DIContainerClass = require(diPath).DIContainer ?? require(diPath).default ?? require("./core/DIContainer").DIContainer;
  console.log("[preload] loaded DIContainer from", diPath);
} catch (err) {
  console.error("[preload] failed to load DIContainer from", diPath, err);
  // fallback to relative require (helps some dev setups)
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  DIContainerClass = require("./core/DIContainer").DIContainer;
}

const container = new DIContainerClass();

const accountService = container.resolve("AccountService");
const entryService = container.resolve("EntryService");
const storageService = container.resolve("LocalStorageService");

contextBridge.exposeInMainWorld("services", {
  AccountService: {
    getAll: async () => await accountService.getAll(),
    add: async (name: string, type: string) => await accountService.add(name, type),
  },
  EntryService: {
    getAll: async () => await entryService.getAll(),
    add: async (debit: string, credit: string, amount: number, particular: string) =>
      await entryService.add(debit, credit, amount, particular),
  },
  StorageService: {
    get: (key: string) => storageService.get(key),
    set: (key: string, value: any) => storageService.set(key, value),
  },
  debug: {
    __dirname,
    cwd: process.cwd(),
    diPath,
  }
});
 */

/* import { contextBridge } from "electron";
import { DIContainer } from "./core/DIContainer";

(async () => {
  const container = new DIContainer();
  await container.init(); // ✅ ensure DB is ready

  const accountService = container.resolve("AccountService");
  const entryService = container.resolve("EntryService");
  const storageService = container.resolve("LocalStorageService");

  contextBridge.exposeInMainWorld("services", {
    AccountService: {
      getAll: async () => await accountService.getAll(),
      add: async (name: string, type: string) => await accountService.add(name, type),
    },
    EntryService: {
      getAll: async () => await entryService.getAll(),
      add: async (debit: string, credit: string, amount: number, particular: string) =>
        await entryService.add(debit, credit, amount, particular),
    },
    StorageService: {
      get: (key: string) => storageService.get(key),
      set: (key: string, value: any) => storageService.set(key, value),
    },
  });

  console.log("[preload] DIContainer initialized successfully");
})();
 */