import { useEffect, useRef, useState } from "react";
import Header from "../components/Header.jsx";
import RgpdBanner from "../components/RgpdBanner.jsx";
import ClientSection from "../components/ClientSection.jsx";
import ProductPicker from "../components/ProductPicker.jsx";
import ExportButtons from "../components/ExportButtons.jsx";
import { Field, Select, Section, Grid, TextArea } from "../components/Inputs.jsx";
import { CONSEIL_SYSTEM } from "../lib/prompts.js";
import { applyCachedClientTo, setCachedClient } from "../lib/clientCache.js";

const TYPES_CONSEIL = [
  { value: "arbitrage", label: "Arbitrage sur contrat existant" },
  { value: "nouveau-placement", label: "Nouveau placement" },
  { value: "rachat", label: "Rachat partiel ou total" },
  { value: "defiscalisation", label: "Défiscalisation" },
  { value: "transmission", label: "Préparation transmission / donation" },
  { value: "retraite", label: "Préparation retraite (PER, etc.)" },
  { value: "autre", label: "Autre" },
];

const EMPTY = {
  prenomClient: "", nomClient: "", dateNaissance: "", situation: "", enfants: "", profession: "",
  profilRisque: "equilibre", horizon: "", objectif: "", objectifSecondaire: "",
  patrimoineTotal: "", assuranceVie: "", epargne: "", immobilier: "", dettes: "", montantInvestir: "",
  nomCabinet: "", orias: "",
  typeConseil: "arbitrage",
  descriptionConseil: "",
  produits: [],
  alternatives: "",
  justificationManuelle: "",
  risquesParticuliers: "",
  dateConseil: new Date().toLocaleDateString("fr-FR"),
};

function buildPrompt(form) {
  const produitsText = form.produits.filter((p) => p.nom).map((p, i) => `
PRODUIT ${i + 1} : ${p.nom}
- Type : ${p.type}
- Risque : ${p.risque}/7
- Frais : ${p.frais}%
- Horizon : ${p.horizon} ans
- Description : ${p.description}`).join("\n") || "Aucun produit listé explicitement (conseil de service ou stratégie globale).";

  return `DONNÉES CLIENT :
- Nom : ${form.prenomClient} ${form.nomClient}
- Date de naissance : ${form.dateNaissance}
- Situation : ${form.situation}
- Enfants : ${form.enfants}
- Profession : ${form.profession}
- Profil MIF2 : ${form.profilRisque}
- Horizon : ${form.horizon} ans
- Objectif principal : ${form.objectif}
- Objectif secondaire : ${form.objectifSecondaire}

PATRIMOINE :
- Total : ${form.patrimoineTotal}€
- Assurance-vie : ${form.assuranceVie}€
- Épargne : ${form.epargne}€
- Immobilier : ${form.immobilier}€
- Dettes : ${form.dettes}€

CONSEIL DONNÉ :
- Type : ${TYPES_CONSEIL.find((t) => t.value === form.typeConseil)?.label || form.typeConseil}
- Description : ${form.descriptionConseil}
- Montant concerné : ${form.montantInvestir}€

PRODUITS / SERVICES CONSEILLÉS :
${produitsText}

ALTERNATIVES EXAMINÉES (à formaliser dans la fiche) :
${form.alternatives || "À déduire automatiquement en fonction du profil et de l'objectif."}

JUSTIFICATION FOURNIE PAR LE CGP (à intégrer) :
${form.justificationManuelle || "À rédiger automatiquement en s'appuyant sur les données client et la cohérence MIF2/DDA."}

RISQUES PARTICULIERS À MENTIONNER :
${form.risquesParticuliers || "Risques génériques liés aux produits financiers à inclure d'office."}

CABINET :
- Nom : ${form.nomCabinet}
- ORIAS : ${form.orias}

DATE DU CONSEIL : ${form.dateConseil}

Rédige la fiche conseil DDA complète maintenant.`;
}

export default function ConseilForm({ onBack, onOpenLibrary }) {
  const [form, setForm] = useState(() => applyCachedClientTo(EMPTY));
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState("form");
  const outputRef = useRef(null);

  useEffect(() => { setCachedClient(form); }, [form.prenomClient, form.nomClient, form.dateNaissance]);

  const removeProduit = (i) => setForm((f) => ({ ...f, produits: f.produits.filter((_, idx) => idx !== i) }));

  const handleGenerate = async () => {
    setError(""); setOutput(""); setLoading(true); setStep("result");
    try {
      setCachedClient(form);
      const result = await window.charlie.generate({
        prompt: buildPrompt(form),
        systemPrompt: CONSEIL_SYSTEM,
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
    date: form.dateConseil,
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif" }}>
      <Header title="Fiche conseil DDA" subtitle="Document réglementaire — défense ACPR" onBack={onBack} onOpenLibrary={onOpenLibrary} />

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "24px 16px" }}>
        {step === "form" && (
          <>
            <RgpdBanner message="Charlie tourne 100% en local. Vraies données client autorisées — ce document est juridique, soyez précis." />

            <ClientSection form={form} onUpdate={setForm} includePatrimoine={true} />

            <Section title="Le conseil donné" icon="📋">
              <Grid>
                <Select label="Type de conseil" value={form.typeConseil} onChange={(v) => setForm((f) => ({ ...f, typeConseil: v }))} options={TYPES_CONSEIL} />
                <Field label="Date du conseil" value={form.dateConseil} onChange={(v) => setForm((f) => ({ ...f, dateConseil: v }))} placeholder="ex: 26/05/2026" />
              </Grid>
              <TextArea
                label="Description précise du conseil"
                hint="Ce que vous avez concrètement conseillé au client (sera repris littéralement)"
                value={form.descriptionConseil}
                onChange={(v) => setForm((f) => ({ ...f, descriptionConseil: v }))}
                placeholder="ex: Arbitrage de 50 000€ depuis le fonds euros vers une allocation 60% actions / 40% obligataire au sein du contrat assurance-vie [nom]."
                minHeight={90}
              />
            </Section>

            <Section title="Produits / services concernés" icon="📊">
              {form.produits.filter((p) => p.nom).length > 0 ? (
                form.produits.map((p, i) => p.nom && (
                  <div key={i} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 14, marginBottom: 10, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a" }}>{p.nom}</div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
                        {p.type} · Risque {p.risque || "?"}/7 · Frais {p.frais || "?"}%
                      </div>
                    </div>
                    <button onClick={() => removeProduit(i)} style={{ background: "#fee2e2", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 12, color: "#ef4444", cursor: "pointer" }}>Retirer</button>
                  </div>
                ))
              ) : (
                <div style={{ padding: 14, background: "#f8fafc", borderRadius: 10, textAlign: "center", color: "#94a3b8", fontSize: 12, marginBottom: 10 }}>
                  Aucun produit listé. Ajoutez-en si le conseil porte sur des produits précis.
                </div>
              )}
              <ProductPicker onPick={(product) => setForm((f) => ({ ...f, produits: [...f.produits, product] }))} />
            </Section>

            <Section title="Argumentation & risques" icon="⚖️">
              <TextArea
                label="Alternatives examinées et écartées (optionnel)"
                hint="Si vide, Charlie déduira des alternatives plausibles à partir du profil"
                value={form.alternatives}
                onChange={(v) => setForm((f) => ({ ...f, alternatives: v }))}
                placeholder="ex: Fonds euros pur écarté car insuffisant pour atteindre l'objectif de rendement à 10 ans. SCPI pure écartée car liquidité limitée."
              />
              <TextArea
                label="Justification fournie par le CGP (optionnel)"
                hint="Vos arguments personnels que Charlie doit intégrer dans la justification d'adéquation"
                value={form.justificationManuelle}
                onChange={(v) => setForm((f) => ({ ...f, justificationManuelle: v }))}
                placeholder="ex: Client expérimenté en marchés actions, comprend les fluctuations. Confirme avoir relu les DICI."
              />
              <TextArea
                label="Risques particuliers à mentionner (optionnel)"
                value={form.risquesParticuliers}
                onChange={(v) => setForm((f) => ({ ...f, risquesParticuliers: v }))}
                placeholder="ex: Risque devise sur les fonds actions internationales. Risque immobilier sur les SCPI."
              />
            </Section>

            <Section title="Cabinet" icon="🏢">
              <Grid>
                <Field label="Nom du cabinet" value={form.nomCabinet} onChange={(v) => setForm((f) => ({ ...f, nomCabinet: v }))} placeholder="ex: Cabinet Dupont Patrimoine" />
                <Field label="Numéro ORIAS" value={form.orias} onChange={(v) => setForm((f) => ({ ...f, orias: v }))} placeholder="ex: 12 345 678" />
              </Grid>
            </Section>

            <button onClick={handleGenerate}
              disabled={loading || !form.nomClient || !form.descriptionConseil}
              style={{ width: "100%", padding: "16px", background: loading ? "#94a3b8" : "linear-gradient(135deg, #8b5cf6, #6366f1)",
                border: "none", borderRadius: 12, color: "#fff", fontSize: 16, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                boxShadow: "0 4px 14px rgba(139,92,246,0.4)" }}>
              {loading ? "Génération en cours..." : "Générer la fiche conseil DDA"}
            </button>

            {error && <div style={{ marginTop: 12, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: 16, fontSize: 13, color: "#dc2626" }}>{error}</div>}
          </>
        )}

        {step === "result" && (
          <div>
            <button onClick={() => { setStep("form"); setOutput(""); }} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 16px", fontSize: 13, color: "#64748b", cursor: "pointer", marginBottom: 16 }}>
              ← Modifier
            </button>

            {!loading && output && <ExportButtons output={output} meta={meta} formats={["docx", "pdf"]} />}

            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, paddingBottom: 16, borderBottom: "1px solid #f1f5f9" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: loading ? "#f59e0b" : "#22c55e", animation: loading ? "pulse 1s infinite" : "none" }} />
                <span style={{ fontSize: 13, fontWeight: 600, color: "#64748b" }}>
                  {loading ? "Charlie rédige la fiche conseil..." : "Fiche conseil générée — relisez et faites signer"}
                </span>
              </div>
              <div ref={outputRef} style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8, color: "#1e293b", maxHeight: 600, overflowY: "auto", fontFamily: "ui-monospace, SFMono-Regular, monospace" }}>
                {output || <span style={{ color: "#94a3b8" }}>La fiche conseil apparaîtra ici...</span>}
              </div>
            </div>

            <div style={{ marginTop: 12, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: 14 }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: "#92400e", marginBottom: 4 }}>Contrôle obligatoire avant signature</div>
              <div style={{ fontSize: 12, color: "#b45309" }}>Document juridique. Relisez chaque section. La fiche doit être contresignée par le client et archivée 5 ans.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
