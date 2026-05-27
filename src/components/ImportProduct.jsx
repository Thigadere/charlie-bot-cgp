import { useState } from "react";

export default function ImportProduct({ onClose, onApply, initial = null }) {
  const [mode, setMode] = useState(initial ? "manual" : "pdf");
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState("");
  const [data, setData] = useState(initial || EMPTY);

  const pickPdf = async () => {
    setError("");
    const res = await window.charlie.pickAndExtractPdf();
    if (res.canceled) return;
    if (!res.ok) {
      setError(res.error);
      return;
    }
    setText(res.text);
    setFileName(res.fileName);
  };

  const extract = async () => {
    if (!text.trim()) return;
    setError("");
    setExtracting(true);
    try {
      const res = await window.charlie.extractProduct(text);
      if (!res.ok) setError(res.error);
      else {
        setData({ ...EMPTY, ...res.data });
        setMode("manual");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setExtracting(false);
    }
  };

  const apply = () => {
    if (!data.nom) {
      setError("Le nom du produit est obligatoire.");
      return;
    }
    onApply(data);
    onClose();
  };

  return (
    <div style={overlay} onClick={onClose}>
      <div style={modal} onClick={(e) => e.stopPropagation()}>
        <div style={head}>
          <h2 style={{ margin: 0, fontSize: 18, color: "#0f172a" }}>{initial ? "Modifier un produit" : "Ajouter un produit"}</h2>
          <button onClick={onClose} style={closeBtn}>×</button>
        </div>

        {!initial && (
          <div style={tabs}>
            <button onClick={() => setMode("pdf")} style={mode === "pdf" ? tabActive : tab}>Importer un DICI (PDF)</button>
            <button onClick={() => setMode("text")} style={mode === "text" ? tabActive : tab}>Coller un texte</button>
            <button onClick={() => setMode("manual")} style={mode === "manual" ? tabActive : tab}>Saisie manuelle</button>
          </div>
        )}

        {mode === "pdf" && (
          <div style={{ marginTop: 16 }}>
            <button onClick={pickPdf} style={pickBtn}>
              📄 {fileName ? `Changer (${fileName})` : "Choisir un DICI / KIID"}
            </button>
            <p style={hint}>Charlie extrait le nom, risque, perfs, frais, horizon et description.</p>
            <button onClick={extract} disabled={extracting || !text.trim()} style={{ ...cta, opacity: extracting || !text.trim() ? 0.5 : 1, cursor: extracting || !text.trim() ? "not-allowed" : "pointer" }}>
              {extracting ? "Extraction en cours..." : "Extraire et continuer"}
            </button>
          </div>
        )}

        {mode === "text" && (
          <div style={{ marginTop: 16 }}>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Collez ici la fiche produit, le DICI, ou une description..."
              style={ta}
            />
            <button onClick={extract} disabled={extracting || !text.trim()} style={{ ...cta, opacity: extracting || !text.trim() ? 0.5 : 1, cursor: extracting || !text.trim() ? "not-allowed" : "pointer" }}>
              {extracting ? "Extraction en cours..." : "Extraire et continuer"}
            </button>
          </div>
        )}

        {mode === "manual" && (
          <div style={{ marginTop: 16 }}>
            <ProductForm data={data} onChange={setData} />
            <button onClick={apply} style={cta}>Enregistrer</button>
          </div>
        )}

        {error && <div style={errBox}>{error}</div>}
      </div>
    </div>
  );
}

function ProductForm({ data, onChange }) {
  const set = (k, v) => onChange({ ...data, [k]: v });
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 12px" }}>
      <Field label="Nom du produit" value={data.nom} onChange={(v) => set("nom", v)} placeholder="ex: Carmignac Patrimoine" full />
      <Select label="Type" value={data.type} onChange={(v) => set("type", v)} options={TYPES} />
      <Field label="Risque (1-7)" value={data.risque} onChange={(v) => set("risque", v)} placeholder="4" />
      <Field label="Horizon (années)" value={data.horizon} onChange={(v) => set("horizon", v)} placeholder="5" />
      <Field label="Perf 1 an (%)" value={data.perf1an} onChange={(v) => set("perf1an", v)} placeholder="6.2" />
      <Field label="Perf 3 ans (%)" value={data.perf3ans} onChange={(v) => set("perf3ans", v)} placeholder="18.5" />
      <Field label="Frais annuels (%)" value={data.frais} onChange={(v) => set("frais", v)} placeholder="1.8" />
      <div style={{ gridColumn: "1 / -1" }}>
        <label style={lbl}>Description</label>
        <textarea value={data.description} onChange={(e) => set("description", e.target.value)} placeholder="Stratégie du fonds, gestion, allocations..." style={{ ...inp, minHeight: 70, resize: "vertical" }} />
      </div>
    </div>
  );
}

const EMPTY = { nom: "", type: "opcvm", risque: "", perf1an: "", perf3ans: "", frais: "", horizon: "", description: "" };
const TYPES = [
  { value: "opcvm", label: "OPCVM / Fonds" },
  { value: "etf", label: "ETF" },
  { value: "scpi", label: "SCPI" },
  { value: "assurance-vie", label: "Assurance-vie" },
  { value: "per", label: "PER" },
  { value: "structuré", label: "Produit structuré" },
  { value: "pe", label: "Private Equity" },
];

function Field({ label, value, onChange, placeholder, full }) {
  return (
    <div style={{ marginBottom: 12, gridColumn: full ? "1 / -1" : "auto" }}>
      <label style={lbl}>{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={inp} />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: 12 }}>
      <label style={lbl}>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={inp}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

const lbl = { display: "block", fontSize: 11, fontWeight: 600, color: "#64748b", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" };
const inp = { width: "100%", padding: "8px 10px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, color: "#1e293b", boxSizing: "border-box", outline: "none", background: "#fff" };
const overlay = { position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 24 };
const modal = { background: "#fff", borderRadius: 16, padding: 24, maxWidth: 600, width: "100%", maxHeight: "85vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" };
const head = { display: "flex", justifyContent: "space-between", alignItems: "center" };
const closeBtn = { background: "transparent", border: "none", fontSize: 28, color: "#94a3b8", cursor: "pointer", lineHeight: 1 };
const tabs = { display: "flex", gap: 4, marginTop: 16, borderBottom: "1px solid #e2e8f0" };
const tab = { background: "transparent", border: "none", padding: "10px 14px", fontSize: 12, color: "#64748b", cursor: "pointer", borderBottom: "2px solid transparent", fontWeight: 600 };
const tabActive = { ...tab, color: "#3b82f6", borderBottom: "2px solid #3b82f6" };
const pickBtn = { background: "#eff6ff", border: "1px dashed #93c5fd", borderRadius: 8, padding: "14px 16px", fontSize: 14, color: "#3b82f6", cursor: "pointer", width: "100%", fontWeight: 600 };
const ta = { width: "100%", minHeight: 160, padding: 12, border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, fontFamily: "inherit", resize: "vertical", boxSizing: "border-box", outline: "none" };
const hint = { fontSize: 11, color: "#94a3b8", marginTop: 12, marginBottom: 12, lineHeight: 1.5 };
const cta = { width: "100%", padding: "12px", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", border: "none", borderRadius: 10, color: "#fff", fontSize: 14, fontWeight: 700, marginTop: 16, cursor: "pointer" };
const errBox = { marginTop: 12, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: 12, fontSize: 13, color: "#dc2626" };
