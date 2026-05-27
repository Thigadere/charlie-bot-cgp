const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("charlie", {
  status: () => ipcRenderer.invoke("ollama:status"),

  pullModel: (onProgress) => {
    const listener = (_e, p) => onProgress(p);
    ipcRenderer.on("ollama:pull-progress", listener);
    return ipcRenderer.invoke("ollama:pull").finally(() => {
      ipcRenderer.removeListener("ollama:pull-progress", listener);
    });
  },

  generate: ({ prompt, systemPrompt, onChunk }) => {
    const listener = (_e, text) => onChunk(text);
    ipcRenderer.on("ollama:generate-chunk", listener);
    return ipcRenderer.invoke("ollama:generate", { prompt, systemPrompt }).finally(() => {
      ipcRenderer.removeListener("ollama:generate-chunk", listener);
    });
  },

  cancel: () => ipcRenderer.invoke("ollama:cancel"),

  onFatal: (cb) => ipcRenderer.on("ollama:fatal", (_e, msg) => cb(msg)),

  submitLead: (lead) => ipcRenderer.invoke("lead:submit", lead),

  openExternal: (url) => ipcRenderer.invoke("shell:open", url),

  pickAndExtractPdf: () => ipcRenderer.invoke("pdf:pickAndExtract"),

  extractClient: (text) => ipcRenderer.invoke("extract:client", text),
  extractProduct: (text) => ipcRenderer.invoke("extract:product", text),

  library: {
    list: () => ipcRenderer.invoke("library:list"),
    add: (product) => ipcRenderer.invoke("library:add", product),
    update: (id, updates) => ipcRenderer.invoke("library:update", { id, updates }),
    remove: (id) => ipcRenderer.invoke("library:remove", id),
    revealFolder: () => ipcRenderer.invoke("library:revealFolder"),
  },

  export: (format, text, meta) => ipcRenderer.invoke("export:save", { format, text, meta }),
  revealFile: (path) => ipcRenderer.invoke("export:revealFile", path),
});
