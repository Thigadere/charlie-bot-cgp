import { useEffect, useRef, useState } from "react";
import Header from "../components/Header.jsx";
import RgpdBanner from "../components/RgpdBanner.jsx";
import ClientSection from "../components/ClientSection.jsx";
import ProductPicker from "../components/ProductPicker.jsx";
import ExportButtons from "../components/ExportButtons.jsx";
import { Field, Select, Section, Grid, TextArea } from "../components/Inputs.jsx";
import { PROPOSAL_SYSTEM } from "../lib/prompts.js";
import { applyCachedClientTo, setCachedClient } from "../lib/clientCache.js";

const DEMO_FORM = {
  prenomClient: "Pierre", nomClient: "Martin", dateNaissance: "14/03/1972",
  situation: "marié, 2 enfants", enfants: "2", profession: "Directeur financier d'un groupe industriel",
  profilRisque: "equilibre", horizon: "10",
  objectif: "Préparation retraite et constitution d'un capital transmissible",
  objectifSecondaire: "Diversification et revenus complémentaires à partir de 65 ans",
  patrimoineTotal: "1250000", assuranceVie: "320000", epargne: "145000",
  immobilier: "420000", dettes: "78000", montantInvestir: "200000",
  nomCabinet: "Cabinet Dupont Patrimoine", orias: "12 345 678",
  produits: [
    { nom: "Carmignac Patrimoine A EUR Acc", type: "opcvm", risque: "4", perf1an: "6.2", perf3ans: "18.5", frais: "1.85", horizon: "5", description: "Fonds multi-actifs flexible géré activement depuis 1989. Allocation cible 40% actions mondiales, 60% obligations." },
    { nom: "Primovie SCPI", type: "scpi", risque: "3", perf1an: "4.7", perf3ans: "14.2", frais: "10", horizon: "8", description: "SCPI thématique santé et éducation. Taux de distribution 2024 : 4.71%. Revenus trimestriels." },
    { nom: "Amundi MSCI World UCITS ETF EUR Acc", type: "etf", risque: "5", perf1an: "22.4", perf3ans: "42.1", frais: "0.38", horizon: "8", description: "ETF capitalisant répliquant l'indice MSCI World. Frais ultra-bas, diversification mondiale." },
  ],
  format: "ppt",
  instructions: "Insister sur la dimension de préparation à la retraite. Inclure une simulation projective à 10 ans.",
};

const EMPTY = {
  prenomClient: "", nomClient: "", dateNaissance: "", situation: "", enfants: "", profession: "",
  profilRisque: "equilibre", horizon: "", objectif: "", objectifSecondaire: "",
  patrimoineTotal: "", assuranceVie: "", epargne: "", immobilier: "", dettes: "", montantInvestir: "",
  nomCabinet: "", orias: "",
  produits: [{ nom: "", type: "opcvm", risque: "", perf1an: "", perf3ans: "", frais: "", horizon: "", description: "" }],
  format: "ppt", instructions: "",
};

function buildPrompt(form) {
  const produitsText = form.produits.filter((p) => p.nom).map((p, i) => `
PRODUIT ${i + 1} : ${p.nom}
- Type : ${p.type}
- Niveau de risque : ${p.risque}/7
- Performance 1 an : ${p.perf1an}%
- Performance 3 ans : ${p.perf3ans}%
- Frais totaux annuels : ${p.frais}%
- Horizon recommandé : ${p.horizon} ans
- Description : ${p.description}`).join("\n");

  return `DONNÉES CLIENT (traitement 100% local) :
- Nom : ${form.prenomClient} ${form.nomClient}
- Date de naissance : ${form.dateNaissance}
- Situation familiale : ${form.situation}
- Nombre d'enfants : ${form.enfants}
- Profession : ${form.profession}
- Profil de risque MIF2 : ${form.profilRisque}
- Horizon d'investissement : ${form.horizon} ans
- Objectif principal : ${form.objectif}
- Objectif secondaire : ${form.objectifSecondaire}

PATRIMOINE EXISTANT :
- Patrimoine total : ${form.patrimoineTotal}€
- Assurance-vie existante : ${form.assuranceVie}€
- Épargne bancaire : ${form.epargne}€
- Immobilier : ${form.immobilier}€
- Dettes en cours : ${form.dettes}€
- Montant à investir : ${form.montantInvestir}€

PRODUITS À RECOMMANDER :
${produitsText}

CABINET :
- Nom : ${form.nomCabinet}
- ORIAS : ${form.orias}

FORMAT DEMANDÉ : ${form.format === "ppt" ? "PowerPoint (slides structurées)" : "Word (document sections)"}

INSTRUCTIONS COMPLÉMENTAIRES : ${form.instructions || "Aucune"}

Génère la proposition d'investissement complète maintenant.`;
}

export default function ProposalForm({ onBack, onOpenLibrary }) {
  const [form, setForm] = useState(() => applyCachedClientTo(EMPTY));
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState("form");
  const outputRef = useRef(null);

  useEffect(() => { setCachedClient(form); }, [form.prenomClient, form.nomClient, form.dateNaissance]);

  const removeProduit = (i) => setForm((f) => ({ ...f, produits: f.produits.filter((_, idx) => idx !== i) }));
  const updateProduit = (i, key, value) => setForm((f) => { const p = [...f.produits]; p[i] = { ...p[i], [key]: value }; return { ...f, produits: p }; });

  const handleGenerate = async () => {
    setError(""); setOutput(""); setLoading(true); setStep("result");
    try {
      setCachedClient(form);
      const result = await window.charlie.generate({
        prompt: buildPrompt(form),
        systemPrompt: PROPOSAL_SYSTEM,
        onChunk: (text) => {
          setOutput(text);
          setTimeout(() => outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight, behavior: "smooth" }), 50);
        },
      });
      if (!result.ok && !result.aborted) throw new Error(result.error || "Erreur inconnue");
    } catch (e) {
      setError(e.message); setStep("form");
    } finally { setLoading(false); }
  };

  const meta = {
    clientName: `${form.prenomClient} ${form.nomClient}`.trim() || "Client",
    cabinet: form.nomCabinet,
    orias: form.orias,
    date: new Date().toLocaleDateString("fr-FR"),
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif" }}>
      <Header title="Proposition d'investissement" subtitle="Allocation et justification MIF2/DDA" onBack={onBack} onOpenLibrary={onOpenLibrary} />

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "24px 16px" }}>
        {step === "form" && (
          <>
            <RgpdBanner />

            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
              <button onClick={() => setForm(DEMO_FORM)} style={demoBtn}>🧪 Charger un exemple</button>
            </div>

            <ClientSection form={form} onUpdate={setForm} includePatrimoine={true} />

            <Section title="Produits à recommander" icon="📊">
              {form.produits.filter((p) => p.nom).length > 0 ? (
                form.produits.map((p, i) => p.nom && (
                  <div key={i} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 16, marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>{p.nom}</div>
                        <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                          {p.type} · Risque {p.risque || "?"}/7 · Horizon {p.horizon || "?"} ans · Frais {p.frais || "?"}%
                        </div>
                      </div>
                      <button onClick={() => removeProduit(i)} style={{ background: "#fee2e2", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 12, color: "#ef4444", cursor: "pointer" }}>Retirer</button>
                    </div>
                    <Grid>
                      <Field label="Risque (1-7)" value={p.risque} onChange={(v) => updateProduit(i, "risque", v)} placeholder="4" />
                      <Field label="Horizon (années)" value={p.horizon} onChange={(v) => updateProduit(i, "horizon", v)} placeholder="5" />
                      <Field label="Perf 1 an (%)" value={p.perf1an} onChange={(v) => updateProduit(i, "perf1an", v)} placeholder="6.2" />
                      <Field label="Perf 3 ans (%)" value={p.perf3ans} onChange={(v) => updateProduit(i, "perf3ans", v)} placeholder="18.5" />
                      <Field label="Frais annuels (%)" value={p.frais} onChange={(v) => updateProduit(i, "frais", v)} placeholder="1.8" />
                    </Grid>
                  </div>
                ))
              ) : (
                <div style={{ padding: 20, background: "#f8fafc", borderRadius: 10, textAlign: "center", color: "#94a3b8", fontSize: 13, marginBottom: 12 }}>
                  Aucun produit sélectionné. Ajoutez-en depuis votre bibliothèque ou importez un DICI.
                </div>
              )}
              <ProductPicker onPick={(product) => setForm((f) => {
                const empty = f.produits.findIndex((p) => !p.nom);
                if (empty >= 0) { const next = [...f.produits]; next[empty] = product; return { ...f, produits: next }; }
                return { ...f, produits: [...f.produits, product] };
              })} />
            </Section>

            <Section title="Cabinet & format de sortie" icon="🏢">
              <Grid>
                <Field label="Nom du cabinet" value={form.nomCabinet} onChange={(v) => setForm((f) => ({ ...f, nomCabinet: v }))} placeholder="ex: Cabinet Dupont Patrimoine" />
                <Field label="Numéro ORIAS" value={form.orias} onChange={(v) => setForm((f) => ({ ...f, orias: v }))} placeholder="ex: 12 345 678" />
              </Grid>
              <Select label="Format de sortie" value={form.format} onChange={(v) => setForm((f) => ({ ...f, format: v }))}
                options={[
                  { value: "ppt", label: "PowerPoint — slides structurées pour présentation client" },
                  { value: "word", label: "Word — document complet pour envoi ou archivage" },
                ]} />
              <TextArea label="Instructions complémentaires (optionnel)" value={form.instructions} onChange={(v) => setForm((f) => ({ ...f, instructions: v }))}
                placeholder="ex: Insister sur la dimension ESG, ton très pédagogique, simulation sur 10 ans..." />
            </Section>

            <button onClick={handleGenerate}
              disabled={loading || !form.nomClient || !form.montantInvestir || form.produits[0].nom === ""}
              style={{ width: "100%", padding: "16px", background: loading ? "#94a3b8" : "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                border: "none", borderRadius: 12, color: "#fff", fontSize: 16, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                boxShadow: "0 4px 14px rgba(59,130,246,0.4)" }}>
              {loading ? "Génération en cours..." : "Générer la proposition d'investissement"}
            </button>

            {error && <div style={{ marginTop: 12, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: 16, fontSize: 13, color: "#dc2626" }}>{error}</div>}
          </>
        )}

        {step === "result" && (
          <div>
            <button onClick={() => { setStep("form"); setOutput(""); }} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 16px", fontSize: 13, color: "#64748b", cursor: "pointer", marginBottom: 16 }}>
              ← Modifier
            </button>

            {!loading && output && <ExportButtons output={output} meta={meta} formats={["pptx", "docx", "pdf"]} />}

            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, paddingBottom: 16, borderBottom: "1px solid #f1f5f9" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: loading ? "#f59e0b" : "#22c55e", animation: loading ? "pulse 1s infinite" : "none" }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: "#64748b" }}>
                  {loading ? "Charlie rédige votre proposition..." : "Proposition générée — vérifiez avant envoi client"}
                </span>
              </div>
              <div ref={outputRef} style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8, color: "#1e293b", maxHeight: 600, overflowY: "auto", fontFamily: "ui-monospace, SFMono-Regular, monospace" }}>
                {output || <span style={{ color: "#94a3b8" }}>La proposition apparaîtra ici...</span>}
              </div>
            </div>

            <div style={{ marginTop: 12, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: 14 }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: "#92400e", marginBottom: 4 }}>Contrôle obligatoire avant envoi</div>
              <div style={{ fontSize: 12, color: "#b45309" }}>Vérifiez les chiffres (performances, frais) sur les DICI officiels. Charlie génère — vous validez.</div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        * { box-sizing: border-box; }
        input:focus, select:focus, textarea:focus { border-color: #3b82f6 !important; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </div>
  );
}

const demoBtn = { background: "transparent", border: "1px dashed #cbd5e1", borderRadius: 6, padding: "4px 12px", fontSize: 11, color: "#64748b", cursor: "pointer", fontWeight: 600 };
