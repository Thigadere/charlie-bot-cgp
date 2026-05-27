import { useState } from "react";

export default function ImportClient({ onClose, onApply }) {
  const [mode, setMode] = useState("text");
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState(null);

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
    setPreview(null);
    try {
      const res = await window.charlie.extractClient(text);
      if (!res.ok) {
        setError(res.error);
      } else {
        setPreview(res.data);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setExtracting(false);
    }
  };

  return (
    <div style={overlay} onClick={onClose}>
      <div style={modal} onClick={(e) => e.stopPropagation()}>
        <div style={head}>
          <h2 style={{ margin: 0, fontSize: 18, color: "#0f172a" }}>Importer une fiche client</h2>
          <button onClick={onClose} style={closeBtn}>×</button>
        </div>

        {!preview ? (
          <>
            <div style={tabs}>
              <button onClick={() => setMode("text")} style={mode === "text" ? tabActive : tab}>Coller un texte</button>
              <button onClick={() => setMode("pdf")} style={mode === "pdf" ? tabActive : tab}>Importer un PDF</button>
            </div>

            {mode === "pdf" ? (
              <div style={{ marginTop: 16 }}>
                <button onClick={pickPdf} style={pickBtn}>
                  📄 {fileName ? `Changer (${fileName})` : "Choisir un PDF"}
                </button>
                {fileName && (
                  <div style={{ marginTop: 12, fontSize: 12, color: "#64748b" }}>
                    Texte extrait : <strong>{text.length} caractères</strong>. Cliquez sur "Extraire les infos" ci-dessous.
                  </div>
                )}
                <p style={hint}>
                  PDF accepté : compte-rendu de RDV, bilan patrimonial, fiche client.
                  <br />
                  PDF scanné (image) non supporté — utilisez l'onglet "Coller un texte".
                </p>
              </div>
            ) : (
              <div style={{ marginTop: 16 }}>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Collez ici votre note de RDV, bilan patrimonial, ou toute description du client..."
                  style={ta}
                />
              </div>
            )}

            <button onClick={extract} disabled={extracting || !text.trim()} style={{ ...cta, opacity: extracting || !text.trim() ? 0.5 : 1, cursor: extracting || !text.trim() ? "not-allowed" : "pointer" }}>
              {extracting ? "Extraction en cours (30-60 sec)..." : "Extraire les infos"}
            </button>

            {error && <div style={errBox}>{error}</div>}
          </>
        ) : (
          <Preview
            data={preview}
            onApply={() => {
              onApply(preview);
              onClose();
            }}
            onBack={() => setPreview(null)}
          />
        )}
      </div>
    </div>
  );
}

function Preview({ data, onApply, onBack }) {
  const filled = Object.entries(data).filter(([_, v]) => v && String(v).trim());
  return (
    <div style={{ marginTop: 16 }}>
      <div style={{ fontSize: 13, color: "#64748b", marginBottom: 12 }}>
        {filled.length} champ(s) extrait(s). Vérifiez avant d'appliquer.
      </div>
      <div style={previewBox}>
        {filled.map(([k, v]) => (
          <div key={k} style={previewRow}>
            <span style={previewKey}>{LABELS[k] || k}</span>
            <span style={previewVal}>{String(v)}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <button onClick={onBack} style={ghostBtn}>← Recommencer</button>
        <button onClick={onApply} style={{ ...cta, flex: 1, marginTop: 0 }}>Appliquer au formulaire</button>
      </div>
    </div>
  );
}

const LABELS = {
  prenomClient: "Prénom",
  nomClient: "Nom",
  dateNaissance: "Date de naissance",
  situation: "Situation",
  enfants: "Enfants",
  profession: "Profession",
  profilRisque: "Profil MIF2",
  horizon: "Horizon",
  objectif: "Objectif",
  objectifSecondaire: "Objectif secondaire",
  patrimoineTotal: "Patrimoine total",
  assuranceVie: "Assurance-vie",
  epargne: "Épargne",
  immobilier: "Immobilier",
  dettes: "Dettes",
  montantInvestir: "Montant à investir",
};

const overlay = { position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 24 };
const modal = { background: "#fff", borderRadius: 16, padding: 24, maxWidth: 560, width: "100%", maxHeight: "85vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,0.3)" };
const head = { display: "flex", justifyContent: "space-between", alignItems: "center" };
const closeBtn = { background: "transparent", border: "none", fontSize: 28, color: "#94a3b8", cursor: "pointer", lineHeight: 1 };
const tabs = { display: "flex", gap: 8, marginTop: 16, borderBottom: "1px solid #e2e8f0" };
const tab = { background: "transparent", border: "none", padding: "10px 16px", fontSize: 13, color: "#64748b", cursor: "pointer", borderBottom: "2px solid transparent", fontWeight: 600 };
const tabActive = { ...tab, color: "#3b82f6", borderBottom: "2px solid #3b82f6" };
const pickBtn = { background: "#eff6ff", border: "1px dashed #93c5fd", borderRadius: 8, padding: "14px 16px", fontSize: 14, color: "#3b82f6", cursor: "pointer", width: "100%", fontWeight: 600 };
const ta = { width: "100%", minHeight: 200, padding: 12, border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, fontFamily: "inherit", resize: "vertical", boxSizing: "border-box", outline: "none" };
const hint = { fontSize: 11, color: "#94a3b8", marginTop: 12, lineHeight: 1.5 };
const cta = { width: "100%", padding: "12px", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", border: "none", borderRadius: 10, color: "#fff", fontSize: 14, fontWeight: 700, marginTop: 16 };
const ghostBtn = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: "12px 16px", fontSize: 13, color: "#64748b", cursor: "pointer", fontWeight: 600 };
const errBox = { marginTop: 12, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 8, padding: 12, fontSize: 13, color: "#dc2626" };
const previewBox = { background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 4, maxHeight: 320, overflowY: "auto" };
const previewRow = { display: "flex", padding: "8px 12px", borderBottom: "1px solid #f1f5f9", gap: 12 };
const previewKey = { fontSize: 12, fontWeight: 600, color: "#64748b", minWidth: 130, textTransform: "uppercase", letterSpacing: "0.03em" };
const previewVal = { fontSize: 13, color: "#0f172a", flex: 1 };
