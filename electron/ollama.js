import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { platform, arch } from "node:os";
import { app } from "electron";

const OLLAMA_PORT = 11434;
const OLLAMA_URL = `http://127.0.0.1:${OLLAMA_PORT}`;
const MODEL_NAME = "mistral";

let ollamaProcess = null;

function getBundledOllamaPath() {
  const isDev = !app.isPackaged;
  const base = isDev
    ? join(app.getAppPath(), "resources", "ollama-bin")
    : join(process.resourcesPath, "ollama-bin");

  const p = platform();
  const a = arch();
  const binName = p === "win32" ? "ollama.exe" : "ollama";
  const subdir = `${p}-${a}`;
  const full = join(base, subdir, binName);
  return existsSync(full) ? full : null;
}

function getSystemOllamaPath() {
  const candidates = platform() === "win32"
    ? ["C:\\Program Files\\Ollama\\ollama.exe"]
    : ["/usr/local/bin/ollama", "/opt/homebrew/bin/ollama", "/Applications/Ollama.app/Contents/Resources/ollama"];
  return candidates.find((p) => existsSync(p)) || null;
}

export function resolveOllamaBinary() {
  return getBundledOllamaPath() || getSystemOllamaPath();
}

export async function isOllamaRunning() {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`, { signal: AbortSignal.timeout(2000) });
    return res.ok;
  } catch {
    return false;
  }
}

export async function startOllama() {
  if (await isOllamaRunning()) return { started: false, alreadyRunning: true };

  const binary = resolveOllamaBinary();
  if (!binary) throw new Error("Ollama binary introuvable. Vérifiez que l'application est correctement installée.");

  ollamaProcess = spawn(binary, ["serve"], {
    env: { ...process.env, OLLAMA_HOST: `127.0.0.1:${OLLAMA_PORT}`, OLLAMA_ORIGINS: "*" },
    stdio: "ignore",
    detached: false,
  });

  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 500));
    if (await isOllamaRunning()) return { started: true, alreadyRunning: false };
  }
  throw new Error("Ollama n'a pas démarré dans le délai imparti.");
}

export function stopOllama() {
  if (ollamaProcess) {
    try { ollamaProcess.kill(); } catch {}
    ollamaProcess = null;
  }
}

export async function hasModel() {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`);
    const data = await res.json();
    return (data.models || []).some((m) => m.name.startsWith(MODEL_NAME));
  } catch {
    return false;
  }
}

export async function pullModel(onProgress) {
  const res = await fetch(`${OLLAMA_URL}/api/pull`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: MODEL_NAME, stream: true }),
  });
  if (!res.ok) throw new Error(`Téléchargement du modèle impossible (${res.status}).`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const json = JSON.parse(line);
        if (json.status) onProgress(json);
      } catch {}
    }
  }
}

export async function generateJson(prompt, systemPrompt) {
  const res = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL_NAME,
      prompt: `[INST] ${systemPrompt}\n\n${prompt}\n\nRéponds uniquement avec un objet JSON valide, sans texte autour. [/INST]`,
      stream: false,
      format: "json",
      options: { temperature: 0.1 },
    }),
  });
  if (!res.ok) throw new Error(`Extraction impossible (${res.status}).`);
  const data = await res.json();
  const raw = (data.response || "").trim();
  try {
    return JSON.parse(raw);
  } catch (e) {
    const match = raw.match(/\{[\s\S]*\}/);
    if (match) {
      try { return JSON.parse(match[0]); } catch {}
    }
    throw new Error("Le modèle a renvoyé une réponse non parsable. Réessayez ou complétez manuellement.");
  }
}

export async function generate(prompt, systemPrompt, onChunk, abortSignal) {
  const res = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL_NAME,
      prompt: `[INST] ${systemPrompt}\n\n${prompt} [/INST]`,
      stream: true,
    }),
    signal: abortSignal,
  });
  if (!res.ok) throw new Error(`Génération impossible (${res.status}).`);

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";
    for (const line of lines) {
      if (!line.trim()) continue;
      try {
        const json = JSON.parse(line);
        if (json.response) {
          full += json.response;
          onChunk(full);
        }
      } catch {}
    }
  }
  return full;
}
