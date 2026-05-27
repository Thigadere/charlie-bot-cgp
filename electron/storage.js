import { app } from "electron";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

function dataDir() {
  return join(app.getPath("documents"), "Charlie");
}

function productsPath() {
  return join(dataDir(), "produits.json");
}

async function ensureDir() {
  const dir = dataDir();
  if (!existsSync(dir)) await mkdir(dir, { recursive: true });
}

export async function listProducts() {
  await ensureDir();
  const path = productsPath();
  if (!existsSync(path)) return [];
  try {
    const raw = await readFile(path, "utf8");
    const data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function writeProducts(products) {
  await ensureDir();
  await writeFile(productsPath(), JSON.stringify(products, null, 2), "utf8");
}

function newId() {
  return `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export async function addProduct(product) {
  const products = await listProducts();
  const entry = { id: newId(), createdAt: new Date().toISOString(), ...product };
  products.push(entry);
  await writeProducts(products);
  return entry;
}

export async function updateProduct(id, updates) {
  const products = await listProducts();
  const idx = products.findIndex((p) => p.id === id);
  if (idx === -1) throw new Error("Produit introuvable");
  products[idx] = { ...products[idx], ...updates, id, updatedAt: new Date().toISOString() };
  await writeProducts(products);
  return products[idx];
}

export async function removeProduct(id) {
  const products = await listProducts();
  const next = products.filter((p) => p.id !== id);
  await writeProducts(next);
  return { removed: products.length - next.length };
}

export function dataDirPath() {
  return dataDir();
}
