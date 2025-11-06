import { app, BrowserWindow } from "electron";
import * as path from "path";

let mainWindow: BrowserWindow | null = null;

/**
 * Creates the main BrowserWindow for the bookkeeping app.
 */
function createMainWindow() {
  // Resolve index.html relative to project root (one level up from dist/)
  const indexPath = path.join(__dirname, "..", "index.html");
  const preloadPath = path.join(__dirname, "preload.js");

  console.log("[main] starting Electron app");
  console.log("[main] indexPath =", indexPath);
  console.log("[main] preloadPath =", preloadPath);

  mainWindow = new BrowserWindow({
    width: 1200,
    height: 850,
    minWidth: 900,
    minHeight: 700,
    show: true,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false, // ✅ allows 'require("path")' etc. in preload
      devTools: true,
    },
  });

  // Load the app’s main page
  mainWindow.loadFile(indexPath);

  // Optional: open DevTools automatically in dev mode
  if (!app.isPackaged) {
    mainWindow.webContents.openDevTools({ mode: "detach" });
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

/**
 * App lifecycle
 */
app.whenReady().then(createMainWindow);

app.on("window-all-closed", () => {
  // On macOS, keep the app running until the user quits explicitly
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  // Recreate the window if the dock icon is clicked and no window exists
  if (BrowserWindow.getAllWindows().length === 0) {
    createMainWindow();
  }
});
