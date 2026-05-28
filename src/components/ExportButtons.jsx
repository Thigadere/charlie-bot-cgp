import { useState } from "react";

export default function ExportButtons({ output, meta, formats = ["pptx", "docx", "pdf"], onCopy }) {
  const [status, setStatus] = useState(null);
  const [copied, setCopied] = useState(false);

  const handle = async (format) => {
    setStatus({ format, state: "working" });
    const res = await window.charlie.export(format, output, meta);
    if (res.canceled) return setStatus(null);
    if (!res.ok) return setStatus({ format, state: "error", error: res.error });
    setStatus({ format, state: "done", path: res.path });
    setTimeout(() => setStatus(null), 4000);
  };

  const copy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onCopy?.();
  };

  const LABELS = {
    pptx: "📊 PowerPoint",
    docx: "📝 Word",
    pdf: "📄 PDF",
  };

  return (
    <>
      <div style={{ display: "flex", gap: 8, marginBottom: 16, alignItems: "center", flexWrap: "wrap" }}>
        {formats.map((fmt) => (
          <button key={fmt} onClick={() => handle(fmt)} disabled={status?.state === "working"} style={btn}>
            {status?.format === fmt && status?.state === "working" ? "..." : LABELS[fmt]}
          </button>
        ))}
        <button onClick={copy} style={{ background: copied ? "#22c55e" : "transparent", border: "1px solid " + (copied ? "#22c55e" : "#e2e8f0"), borderRadius: 8, padding: "8px 14px", fontSize: 13, color: copied ? "#fff" : "#64748b", cursor: "pointer", fontWeight: 600 }}>
          {copied ? "✓ Copié" : "Copier texte"}
        </button>
      </div>

      {status?.state === "done" && (
        <div style={ok}>
          <span style={{ fontSize: 13, color: "#15803d" }}>✓ Fichier enregistré</span>
          <button onClick={() => window.charlie.revealFile(status.path)} style={{ background: "#fff", border: "1px solid #bbf7d0", borderRadius: 6, padding: "4px 10px", fontSize: 12, color: "#15803d", cursor: "pointer", fontWeight: 600 }}>
            Afficher dans le Finder
          </button>
        </div>
      )}

      {status?.state === "error" && (
        <div style={err}>Erreur d'export : {status.error}</div>
      )}
    </>
  );
}

const btn = { background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 13, color: "#fff", cursor: "pointer", fontWeight: 600 };
const ok = { background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: 12, marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" };
const err = { background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: 12, marginBottom: 16, fontSize: 13, color: "#dc2626" };
