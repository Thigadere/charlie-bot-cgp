import { useEffect, useRef, useState } from "react";
import Header from "../components/Header.jsx";
import RgpdBanner from "../components/RgpdBanner.jsx";
import ClientSection from "../components/ClientSection.jsx";
import ExportButtons from "../components/ExportButtons.jsx";
import { Field, Select, Section, Grid, TextArea } from "../components/Inputs.jsx";
import { MEETING_SYSTEM } from "../lib/prompts.js";
import { applyCachedClientTo, setCachedClient } from "../lib/clientCache.js";

const FORMATS = [
  { value: "physique", label: "En cabinet (physique)" },
  { value: "domicile", label: "Au domicile du client" },
  { value: "visio", label: "Visioconférence" },
  { value: "telephone", label: "Téléphone" },
];

const EMPTY = {
  prenomClient: "", nomClient: "", dateNaissance: "", situation: "", enfants: "", profession: "",
  profilRisque: "equilibre", horizon: "", objectif: "", objectifSecondaire: "",
  patrimoineTotal: "", assuranceVie: "", epargne: "", immobilier: "", dettes: "", montantInvestir: "",
  nomCabinet: "", orias: "",
  dateRdv: new Date().toLocaleDateString("fr-FR"),
  dureeRdv: "60",
  formatRdv: "physique",
  participants: "",
  contexte: "",
  sujetsAbordes: "",
  decisionsPrises: "",
  documentsRemis: "",
  actionsAMener: "",
  prochainRdv: "",
  notesComplementaires: "",
};

function buildPrompt(form) {
  return `DONNÉES CLIENT :
- Nom : ${form.prenomClient} ${form.nomClient}
- Date de naissance : ${form.dateNaissance}
- Situation : ${form.situation}
- Profession : ${form.profession}
- Profil MIF2 : ${form.profilRisque}
- Objectif principal : ${form.objectif}

RENDEZ-VOUS :
- Date : ${form.dateRdv}
- Durée : ${form.dureeRdv} minutes
- Format : ${FORMATS.find((f) => f.value === form.formatRdv)?.label || form.formatRdv}
- Participants : ${form.participants || "Le conseiller et le client uniquement"}

CONTEXTE DU RDV :
${form.contexte || "Non précisé — à déduire des sujets abordés."}

SUJETS ABORDÉS :
${form.sujetsAbordes}

DÉCISIONS PRISES :
${form.decisionsPrises}

DOCUMENTS REMIS :
${form.documentsRemis || "Aucun document remis lors de ce RDV."}

ACTIONS À MENER :
${form.actionsAMener}

PROCHAIN RDV :
${form.prochainRdv || "Pas encore planifié."}

NOTES COMPLÉMENTAIRES :
${form.notesComplementaires || "Aucune."}

CABINET :
- Nom : ${form.nomCabinet}
- ORIAS : ${form.orias}

Rédige le compte-rendu de RDV complet maintenant.`;
}

export default function MeetingForm({ onBack, onOpenLibrary }) {
  const [form, setForm] = useState(() => applyCachedClientTo(EMPTY));
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState("form");
  const outputRef = useRef(null);

  useEffect(() => { setCachedClient(form); }, [form.prenomClient, form.nomClient, form.dateNaissance]);

  const handleGenerate = async () => {
    setError(""); setOutput(""); setLoading(true); setStep("result");
    try {
      setCachedClient(form);
      const result = await window.charlie.generate({
        prompt: buildPrompt(form),
        systemPrompt: MEETING_SYSTEM,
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
    date: form.dateRdv,
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif" }}>
      <Header title="Compte-rendu de RDV" subtitle="Notes structurées pour traçabilité client" onBack={onBack} onOpenLibrary={onOpenLibrary} />

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "24px 16px" }}>
        {step === "form" && (
          <>
            <RgpdBanner />

            <ClientSection form={form} onUpdate={setForm} includePatrimoine={false} />

            <Section title="Le rendez-vous" icon="📅">
              <Grid>
                <Field label="Date du RDV" value={form.dateRdv} onChange={(v) => setForm((f) => ({ ...f, dateRdv: v }))} placeholder="ex: 26/05/2026" />
                <Field label="Durée (minutes)" value={form.dureeRdv} onChange={(v) => setForm((f) => ({ ...f, dureeRdv: v }))} placeholder="ex: 60" />
                <Select label="Format" value={form.formatRdv} onChange={(v) => setForm((f) => ({ ...f, formatRdv: v }))} options={FORMATS} />
                <Field label="Participants (autres que vous)" value={form.participants} onChange={(v) => setForm((f) => ({ ...f, participants: v }))} placeholder="ex: M. et Mme Martin, leur fils Paul" />
              </Grid>
              <TextArea
                label="Contexte du RDV (optionnel)"
                hint="Pourquoi ce RDV ? Quelle était la demande initiale ?"
                value={form.contexte}
                onChange={(v) => setForm((f) => ({ ...f, contexte: v }))}
                placeholder="ex: Premier RDV depuis 1 an, le client a reçu une prime exceptionnelle de 50 000€ et veut envisager un investissement long terme."
              />
            </Section>

            <Section title="Contenu du RDV" icon="💬">
              <TextArea
                label="Sujets abordés"
                hint="Listez les sujets discutés, séparés par des sauts de ligne ou des tirets"
                value={form.sujetsAbordes}
                onChange={(v) => setForm((f) => ({ ...f, sujetsAbordes: v }))}
                placeholder="- Revue de la situation patrimoniale actuelle&#10;- Discussion sur l'horizon de placement de la prime&#10;- Présentation de 3 allocations possibles&#10;- Question sur la fiscalité PER vs assurance-vie"
                minHeight={120}
              />
              <TextArea
                label="Décisions prises"
                hint="Ce qui a été acté d'un commun accord pendant le RDV"
                value={form.decisionsPrises}
                onChange={(v) => setForm((f) => ({ ...f, decisionsPrises: v }))}
                placeholder="- Allocation équilibrée 60/40 retenue&#10;- 150K€ sur l'assurance-vie, 50K€ sur le PER&#10;- Charlie rédige la proposition formelle d'ici vendredi"
                minHeight={100}
              />
              <TextArea
                label="Documents remis au client"
                value={form.documentsRemis}
                onChange={(v) => setForm((f) => ({ ...f, documentsRemis: v }))}
                placeholder="- DICI Carmignac Patrimoine&#10;- DICI Amundi MSCI World&#10;- Simulation fiscale PER"
                minHeight={70}
              />
            </Section>

            <Section title="Suite à donner" icon="✅">
              <TextArea
                label="Actions à mener (par vous ou le client)"
                hint="Qui fait quoi et pour quand"
                value={form.actionsAMener}
                onChange={(v) => setForm((f) => ({ ...f, actionsAMener: v }))}
                placeholder="- Conseiller : envoyer proposition formelle d'ici vendredi&#10;- Client : signer la fiche conseil DDA sous 15 jours&#10;- Conseiller : programmer le RDV de signature"
                minHeight={90}
              />
              <Field label="Prochain RDV" value={form.prochainRdv} onChange={(v) => setForm((f) => ({ ...f, prochainRdv: v }))} placeholder="ex: 12/06/2026 à 10h — signature de la proposition" />
              <TextArea
                label="Notes complémentaires (optionnel)"
                hint="Tout élément utile mentionné par le client : changement à venir, projet, contrainte..."
                value={form.notesComplementaires}
                onChange={(v) => setForm((f) => ({ ...f, notesComplementaires: v }))}
                placeholder="ex: Le client envisage un déménagement à Lyon dans 2 ans pour raisons pro. À ré-évaluer son immobilier locatif à ce moment-là."
              />
            </Section>

            <Section title="Cabinet" icon="🏢">
              <Grid>
                <Field label="Nom du cabinet" value={form.nomCabinet} onChange={(v) => setForm((f) => ({ ...f, nomCabinet: v }))} placeholder="ex: Cabinet Dupont Patrimoine" />
                <Field label="Numéro ORIAS" value={form.orias} onChange={(v) => setForm((f) => ({ ...f, orias: v }))} placeholder="ex: 12 345 678" />
              </Grid>
            </Section>

            <button onClick={handleGenerate}
              disabled={loading || !form.nomClient || !form.sujetsAbordes}
              style={{ width: "100%", padding: "16px", background: loading ? "#94a3b8" : "linear-gradient(135deg, #10b981, #14b8a6)",
                border: "none", borderRadius: 12, color: "#fff", fontSize: 16, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                boxShadow: "0 4px 14px rgba(16,185,129,0.4)" }}>
              {loading ? "Génération en cours..." : "Générer le compte-rendu de RDV"}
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
                  {loading ? "Charlie rédige le compte-rendu..." : "Compte-rendu généré"}
                </span>
              </div>
              <div ref={outputRef} style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8, color: "#1e293b", maxHeight: 600, overflowY: "auto", fontFamily: "ui-monospace, SFMono-Regular, monospace" }}>
                {output || <span style={{ color: "#94a3b8" }}>Le compte-rendu apparaîtra ici...</span>}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
