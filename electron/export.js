import PptxGenJS from "pptxgenjs";
import { Document, Packer, Paragraph, HeadingLevel, AlignmentType, TextRun } from "docx";

const NAVY = "0F172A";
const BLUE = "3B82F6";
const SLATE = "64748B";
const LIGHT = "F8FAFC";

export async function toPptxBuffer(chunks, meta) {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = meta.cabinet || "Cabinet";
  pptx.title = `Proposition - ${meta.clientName || "Client"}`;

  // Page de garde
  const cover = pptx.addSlide();
  cover.background = { color: NAVY };
  cover.addText("PROPOSITION D'INVESTISSEMENT", {
    x: 0.5, y: 2.5, w: 12, h: 0.6, fontSize: 18, color: "94A3B8", bold: true, fontFace: "Helvetica",
  });
  cover.addText(meta.clientName || "Client", {
    x: 0.5, y: 3.2, w: 12, h: 1.2, fontSize: 48, color: "FFFFFF", bold: true, fontFace: "Helvetica",
  });
  cover.addText(`Préparée par ${meta.cabinet || "[Cabinet]"} · ${meta.date}`, {
    x: 0.5, y: 4.6, w: 12, h: 0.4, fontSize: 14, color: "CBD5E1", fontFace: "Helvetica",
  });
  cover.addText("[LOGO CABINET]", {
    x: 0.5, y: 6.5, w: 4, h: 0.3, fontSize: 10, color: "475569", italic: true, fontFace: "Helvetica",
  });

  // Slides de contenu
  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const slide = pptx.addSlide();
    slide.background = { color: "FFFFFF" };

    // Bandeau titre
    slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.33, h: 0.8, fill: { color: NAVY } });
    slide.addText(c.title, {
      x: 0.5, y: 0.1, w: 12.3, h: 0.6, fontSize: 18, color: "FFFFFF", bold: true, fontFace: "Helvetica", valign: "middle",
    });

    // Contenu
    const textObjects = c.content.map((b) => {
      if (b.type === "bullet") {
        return { text: b.text, options: { bullet: { code: "25A0" }, fontSize: 14, color: "1E293B", paraSpaceAfter: 6 } };
      }
      return { text: b.text, options: { fontSize: 14, color: "1E293B", paraSpaceAfter: 10 } };
    });

    if (textObjects.length === 0) textObjects.push({ text: "—", options: { fontSize: 14, color: SLATE } });

    slide.addText(textObjects, {
      x: 0.5, y: 1.2, w: 12.3, h: 5.5, fontFace: "Helvetica", valign: "top",
    });

    // Footer
    slide.addText(
      `${meta.cabinet || "[Cabinet]"} · ORIAS ${meta.orias || "[XX XXX XXX]"} · ${meta.date} · ${i + 2}/${chunks.length + 1}`,
      { x: 0.5, y: 7.1, w: 12.3, h: 0.3, fontSize: 9, color: SLATE, fontFace: "Helvetica", align: "center" }
    );
  }

  const buf = await pptx.write({ outputType: "nodebuffer" });
  return Buffer.isBuffer(buf) ? buf : Buffer.from(buf);
}

export async function toDocxBuffer(chunks, meta) {
  const sections = [
    new Paragraph({
      text: "PROPOSITION D'INVESTISSEMENT",
      heading: HeadingLevel.HEADING_3,
      spacing: { after: 100 },
    }),
    new Paragraph({
      children: [new TextRun({ text: meta.clientName || "Client", bold: true, size: 56 })],
      spacing: { after: 200 },
    }),
    new Paragraph({
      children: [new TextRun({ text: `${meta.cabinet || "[Cabinet]"} · ${meta.date}`, color: "64748B" })],
      spacing: { after: 600 },
    }),
  ];

  for (const c of chunks) {
    sections.push(
      new Paragraph({
        text: c.title,
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 400, after: 200 },
      })
    );
    for (const b of c.content) {
      if (b.type === "bullet") {
        sections.push(
          new Paragraph({
            text: b.text,
            bullet: { level: 0 },
            spacing: { after: 80 },
          })
        );
      } else {
        sections.push(
          new Paragraph({
            text: b.text,
            spacing: { after: 120 },
          })
        );
      }
    }
  }

  sections.push(
    new Paragraph({
      children: [new TextRun({ text: " ", break: 2 })],
    }),
    new Paragraph({
      children: [new TextRun({
        text: `${meta.cabinet || "[Cabinet]"} · ORIAS ${meta.orias || "[XX XXX XXX]"} · ${meta.date}`,
        color: "94A3B8",
        size: 18,
      })],
      alignment: AlignmentType.CENTER,
    })
  );

  const doc = new Document({
    creator: meta.cabinet || "Cabinet",
    title: `Proposition - ${meta.clientName || "Client"}`,
    sections: [{ children: sections }],
  });
  return await Packer.toBuffer(doc);
}

export function toPdfHtml(chunks, meta) {
  const css = `
    @page { size: A4; margin: 20mm 18mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif; color: #1e293b; margin: 0; line-height: 1.6; }
    .cover { text-align: center; padding: 80px 0 100px; border-bottom: 3px solid #0f172a; margin-bottom: 40px; page-break-after: always; }
    .cover .label { font-size: 12px; color: #64748b; letter-spacing: 0.2em; text-transform: uppercase; font-weight: 600; }
    .cover h1 { font-size: 48px; color: #0f172a; margin: 24px 0 12px; font-weight: 800; }
    .cover .meta { font-size: 14px; color: #64748b; margin-top: 24px; }
    h2 { font-size: 22px; color: #0f172a; margin: 32px 0 16px; padding: 12px 16px; background: #f8fafc; border-left: 4px solid #3b82f6; page-break-after: avoid; }
    p { margin: 0 0 12px; font-size: 13px; }
    ul { margin: 0 0 16px 18px; padding: 0; }
    li { margin-bottom: 6px; font-size: 13px; }
    .footer { position: fixed; bottom: 8mm; left: 18mm; right: 18mm; text-align: center; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 6px; }
    .section { page-break-inside: avoid; }
  `;

  const escape = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const renderChunk = (c) => {
    const body = c.content.map((b) => {
      if (b.type === "bullet") return `<li>${escape(b.text)}</li>`;
      return `<p>${escape(b.text)}</p>`;
    });

    const grouped = [];
    let inList = false;
    for (const html of body) {
      if (html.startsWith("<li>")) {
        if (!inList) { grouped.push("<ul>"); inList = true; }
        grouped.push(html);
      } else {
        if (inList) { grouped.push("</ul>"); inList = false; }
        grouped.push(html);
      }
    }
    if (inList) grouped.push("</ul>");

    return `<section class="section"><h2>${escape(c.title)}</h2>${grouped.join("")}</section>`;
  };

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<title>Proposition - ${escape(meta.clientName || "Client")}</title>
<style>${css}</style>
</head>
<body>
  <div class="cover">
    <div class="label">Proposition d'investissement</div>
    <h1>${escape(meta.clientName || "Client")}</h1>
    <div class="meta">Préparée par ${escape(meta.cabinet || "[Cabinet]")}<br>${escape(meta.date)}</div>
  </div>
  ${chunks.map(renderChunk).join("\n")}
  <div class="footer">${escape(meta.cabinet || "[Cabinet]")} · ORIAS ${escape(meta.orias || "[XX XXX XXX]")} · ${escape(meta.date)}</div>
</body>
</html>`;
}
