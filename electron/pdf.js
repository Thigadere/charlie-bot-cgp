import { readFile } from "node:fs/promises";

let pdfjs = null;

async function getPdfjs() {
  if (!pdfjs) {
    pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  }
  return pdfjs;
}

export async function extractTextFromPdf(filePath) {
  const { getDocument } = await getPdfjs();
  const buffer = await readFile(filePath);
  const data = new Uint8Array(buffer);

  const doc = await getDocument({ data, useSystemFonts: true, disableFontFace: true }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const text = content.items.map((it) => ("str" in it ? it.str : "")).join(" ");
    pages.push(text);
  }
  await doc.cleanup();
  await doc.destroy();

  const fullText = pages.join("\n\n").replace(/\s+/g, " ").trim();
  if (fullText.length < 30) {
    throw new Error("Ce PDF semble être une image scannée (aucun texte extractible). Copiez-collez le texte manuellement.");
  }
  return fullText;
}
