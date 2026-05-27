import { app, BrowserWindow, ipcMain, shell, session, dialog } from "electron";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { startOllama, stopOllama, hasModel, pullModel, generate, isOllamaRunning } from "./ollama.js";
import { writeFile } from "node:fs/promises";
import { extractTextFromPdf } from "./pdf.js";
import { extractClientFromText, extractProductFromText } from "./extract.js";
import { listProducts, addProduct, updateProduct, removeProduct, dataDirPath } from "./storage.js";
import { parseProposal } from "./parse.js";
import { toPptxBuffer, toDocxBuffer, toPdfHtml } from "./export.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const isDev = process.env.NODE_ENV === "development";

app.commandLine.appendSwitch("disable-features", "CrashReporter,MediaRouter,DialMediaRouteProvider");
app.setPath("crashDumps", join(app.getPath("temp"), "charlie-noop"));

let mainWindow = null;
let currentAbortController = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1080,
    height: 800,
    minWidth: 900,
    minHeight: 700,
    title: "Charlie CGP",
    backgroundColor: "#f8fafc",
    webPreferences: {
      preload: join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      devTools: isDev,
    },
  });

  if (isDev) {
    mainWindow.loadURL("http://localhost:5173");
  } else {
    mainWindow.loadFile(join(__dirname, "..", "dist", "index.html"));
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  mainWindow.webContents.on("will-navigate", (event, url) => {
    if (!url.startsWith("http://localhost:5173") && !url.startsWith("file://")) {
      event.preventDefault();
      shell.openExternal(url);
    }
  });
}

function installNetworkLockdown() {
  const filter = { urls: ["<all_urls>"] };
  session.defaultSession.webRequest.onBeforeRequest(filter, (details, callback) => {
    const url = details.url;
    const allowed =
      url.startsWith("http://127.0.0.1:11434") ||
      url.startsWith("http://localhost:11434") ||
      url.startsWith("file://") ||
      url.startsWith("devtools://") ||
      url.startsWith("chrome-extension://") ||
      (isDev && (url.startsWith("http://localhost:5173") || url.startsWith("ws://localhost:5173")));
    if (!allowed) {
      console.log("[network-lockdown] blocked:", url);
      return callback({ cancel: true });
    }
    callback({ cancel: false });
  });
}

app.whenReady().then(async () => {
  installNetworkLockdown();
  createWindow();
  try {
    await startOllama();
  } catch (e) {
    mainWindow?.webContents.once("did-finish-load", () => {
      mainWindow.webContents.send("ollama:fatal", e.message);
    });
  }
});

app.on("window-all-closed", () => {
  stopOllama();
  if (process.platform !== "darwin") app.quit();
});

app.on("before-quit", () => stopOllama());

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

ipcMain.handle("ollama:status", async () => ({
  running: await isOllamaRunning(),
  hasModel: await hasModel(),
}));

ipcMain.handle("ollama:pull", async (event) => {
  await pullModel((progress) => event.sender.send("ollama:pull-progress", progress));
  return true;
});

ipcMain.handle("ollama:generate", async (event, { prompt, systemPrompt }) => {
  if (currentAbortController) currentAbortController.abort();
  currentAbortController = new AbortController();
  try {
    const full = await generate(
      prompt,
      systemPrompt,
      (text) => event.sender.send("ollama:generate-chunk", text),
      currentAbortController.signal,
    );
    return { ok: true, text: full };
  } catch (e) {
    if (e.name === "AbortError") return { ok: false, aborted: true };
    return { ok: false, error: e.message };
  } finally {
    currentAbortController = null;
  }
});

ipcMain.handle("ollama:cancel", () => {
  if (currentAbortController) {
    currentAbortController.abort();
    currentAbortController = null;
  }
});

ipcMain.handle("lead:submit", async (_event, lead) => {
  const webhook = process.env.CHARLIE_LEADS_WEBHOOK;
  if (!webhook) {
    console.log("[lead]", lead);
    return { ok: true, stored: "console" };
  }
  try {
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...lead, source: "charlie-cgp-app", ts: new Date().toISOString() }),
    });
    return { ok: res.ok };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle("shell:open", (_event, url) => shell.openExternal(url));

ipcMain.handle("pdf:pickAndExtract", async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Choisir un PDF",
    properties: ["openFile"],
    filters: [{ name: "PDF", extensions: ["pdf"] }],
  });
  if (result.canceled || result.filePaths.length === 0) return { canceled: true };
  try {
    const text = await extractTextFromPdf(result.filePaths[0]);
    return { ok: true, text, fileName: result.filePaths[0].split("/").pop() };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle("extract:client", async (_event, text) => {
  try {
    const data = await extractClientFromText(text);
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle("extract:product", async (_event, text) => {
  try {
    const data = await extractProductFromText(text);
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle("library:list", () => listProducts());
ipcMain.handle("library:add", (_event, product) => addProduct(product));
ipcMain.handle("library:update", (_event, { id, updates }) => updateProduct(id, updates));
ipcMain.handle("library:remove", (_event, id) => removeProduct(id));
ipcMain.handle("library:revealFolder", () => shell.openPath(dataDirPath()));

function sanitizeFilename(s) {
  return String(s || "proposition").replace(/[^a-zA-Z0-9À-ÿ_\- ]/g, "").trim().slice(0, 80) || "proposition";
}

async function pdfFromHtml(html) {
  const tmp = new BrowserWindow({
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  try {
    await tmp.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(html));
    await new Promise((r) => setTimeout(r, 200));
    return await tmp.webContents.printToPDF({
      pageSize: "A4",
      printBackground: true,
      margins: { top: 0.6, bottom: 0.6, left: 0.6, right: 0.6 },
    });
  } finally {
    tmp.close();
  }
}

ipcMain.handle("export:save", async (_event, { format, text, meta }) => {
  try {
    const chunks = parseProposal(text);
    const baseName = sanitizeFilename(`Proposition_${meta.clientName || "client"}_${meta.date.replace(/\//g, "-")}`);
    const ext = format === "pptx" ? "pptx" : format === "docx" ? "docx" : "pdf";

    const result = await dialog.showSaveDialog(mainWindow, {
      title: "Enregistrer la proposition",
      defaultPath: `${baseName}.${ext}`,
      filters: [{ name: ext.toUpperCase(), extensions: [ext] }],
    });
    if (result.canceled || !result.filePath) return { canceled: true };

    let buffer;
    if (format === "pptx") buffer = await toPptxBuffer(chunks, meta);
    else if (format === "docx") buffer = await toDocxBuffer(chunks, meta);
    else buffer = await pdfFromHtml(toPdfHtml(chunks, meta));

    await writeFile(result.filePath, buffer);
    return { ok: true, path: result.filePath };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle("export:revealFile", (_event, path) => shell.showItemInFolder(path));
