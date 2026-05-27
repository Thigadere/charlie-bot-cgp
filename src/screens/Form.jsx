import { useRef, useState } from "react";
import ImportClient from "../components/ImportClient.jsx";
import ProductPicker from "../components/ProductPicker.jsx";

const SYSTEM_PROMPT = `Tu es un expert en gestion de patrimoine français, spécialisé dans la rédaction de propositions d'investissement conformes aux réglementations MIF2 et DDA.

CONTEXTE : Tu disposes des vraies données client. Ce traitement est 100% local — adresse-toi au client par son nom dans le document.

RÈGLES ABSOLUES :
- Utilise UNIQUEMENT les données fournies dans le formulaire
- N'invente AUCUNE donnée non fournie
- Inclus TOUTES les mentions légales MIF2 obligatoires
- Si c'est un produit d'assurance-vie ou PER, inclus les mentions DDA
- Réponds toujours en français
- Personnalise : utilise le prénom du client, sa situation familiale exacte, ses chiffres exacts

FORMAT DE SORTIE OBLIGATOIRE (sera parsé automatiquement) :

Si format = PowerPoint, utilise EXACTEMENT cette structure pour chaque slide :
### SLIDE 1 : Titre de la slide
- Point clé 1
- Point clé 2
- Point clé 3

### SLIDE 2 : Titre suivant
- ...

Si format = Word, utilise EXACTEMENT cette structure pour chaque section :
## SECTION 1 : Titre de la section
Paragraphe explicatif.
- Point 1
- Point 2

## SECTION 2 : Titre suivant
...

STRUCTURE TYPE D'UNE PROPOSITION (8 à 12 slides/sections) :
1. Page de garde : nom client, date, cabinet
2. Profil du client : situation, objectifs, horizon
3. Analyse patrimoniale : photo actuelle
4. Profil de risque MIF2
5. Une slide par produit recommandé (nom, type, risque, perfs, frais, horizon, justification d'adéquation)
6. Synthèse de l'allocation proposée
7. Frais totaux et impact
8. Mentions légales (passages obligatoires, perfs passées ≠ futures, ORIAS, date)

MENTIONS LÉGALES À INCLURE :
- Profil de risque du client clairement indiqué
- Adéquation MIF2 de chaque produit justifiée pour CE client précis
- Niveau de risque (1 à 7) pour chaque produit
- Frais totaux (TER + entrée + gestion)
- Horizon de détention recommandé
- "Les performances passées ne préjugent pas des performances futures"
- Date du document et numéro ORIAS du cabinet`;

const DEMO_FORM = {
  prenomClient: "Pierre",
  nomClient: "Martin",
  dateNaissance: "14/03/1972",
  situation: "marié, 2 enfants",
  enfants: "2",
  profession: "Directeur financier d'un groupe industriel",
  profilRisque: "equilibre",
  horizon: "10",
  objectif: "Préparation retraite et constitution d'un capital transmissible",
  objectifSecondaire: "Diversification et revenus complémentaires à partir de 65 ans",
  patrimoineTotal: "1250000",
  assuranceVie: "320000",
  epargne: "145000",
  immobilier: "420000",
  dettes: "78000",
  montantInvestir: "200000",
  nomCabinet: "Cabinet Dupont Patrimoine",
  orias: "12 345 678",
  produits: [
    {
      nom: "Carmignac Patrimoine A EUR Acc",
      type: "opcvm",
      risque: "4",
      perf1an: "6.2",
      perf3ans: "18.5",
      frais: "1.85",
      horizon: "5",
      description: "Fonds multi-actifs flexible géré activement depuis 1989. Allocation cible 40% actions mondiales, 60% obligations souveraines et corporate investment grade. Approche défensive avec couverture systématique du risque devises.",
    },
    {
      nom: "Primovie SCPI",
      type: "scpi",
      risque: "3",
      perf1an: "4.7",
      perf3ans: "14.2",
      frais: "10",
      horizon: "8",
      description: "SCPI thématique santé et éducation. Patrimoine de 4 milliards d'euros, plus de 250 immeubles en Europe. Taux de distribution 2024 : 4.71%. Revenus trimestriels, idéal pour diversification immobilière sans gestion locative.",
    },
    {
      nom: "Amundi MSCI World UCITS ETF EUR Acc",
      type: "etf",
      risque: "5",
      perf1an: "22.4",
      perf3ans: "42.1",
      frais: "0.38",
      horizon: "8",
      description: "ETF capitalisant répliquant l'indice MSCI World (1 500 grandes capitalisations de 23 pays développés). Frais ultra-bas, liquidité quotidienne, diversification mondiale en un seul produit. Adapté à un horizon long.",
    },
  ],
  format: "ppt",
  instructions: "Insister sur la dimension de préparation à la retraite. Inclure une simulation projective à 10 ans sur l'allocation proposée.",
};

const EMPTY_FORM = {
  prenomClient: "",
  nomClient: "",
  dateNaissance: "",
  situation: "",
  enfants: "",
  profession: "",
  profilRisque: "equilibre",
  horizon: "",
  objectif: "",
  objectifSecondaire: "",
  patrimoineTotal: "",
  assuranceVie: "",
  epargne: "",
  immobilier: "",
  dettes: "",
  montantInvestir: "",
  nomCabinet: "",
  orias: "",
  produits: [{ nom: "", type: "opcvm", risque: "", perf1an: "", perf3ans: "", frais: "", horizon: "", description: "" }],
  format: "ppt",
  instructions: "",
};

const profils = [
  { value: "prudent", label: "Prudent (1-3/7)" },
  { value: "equilibre", label: "Équilibré (4/7)" },
  { value: "dynamique", label: "Dynamique (5-6/7)" },
  { value: "offensif", label: "Offensif (7/7)" },
];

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

export default function Form({ onOpenLibrary }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [step, setStep] = useState("form");
  const [showImportClient, setShowImportClient] = useState(false);
  const [exportStatus, setExportStatus] = useState(null);
  const outputRef = useRef(null);

  const applyClientData = (data) => {
    setForm((f) => {
      const next = { ...f };
      for (const k of Object.keys(data)) {
        if (data[k] && String(data[k]).trim()) next[k] = String(data[k]);
      }
      return next;
    });
  };

  const updateField = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const updateProduit = (i, key, value) =>
    setForm((f) => {
      const p = [...f.produits];
      p[i] = { ...p[i], [key]: value };
      return { ...f, produits: p };
    });

  const removeProduit = (i) =>
    setForm((f) => ({ ...f, produits: f.produits.filter((_, idx) => idx !== i) }));

  const handleGenerate = async () => {
    setError("");
    setOutput("");
    setLoading(true);
    setStep("result");
    try {
      const prompt = buildPrompt(form);
      const result = await window.charlie.generate({
        prompt,
        systemPrompt: SYSTEM_PROMPT,
        onChunk: (text) => {
          setOutput(text);
          setTimeout(() => outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight, behavior: "smooth" }), 50);
        },
      });
      if (!result.ok && !result.aborted) throw new Error(result.error || "Erreur inconnue");
    } catch (e) {
      setError(e.message);
      setStep("form");
    } finally {
      setLoading(false);
    }
  };

  const cancelGeneration = async () => {
    await window.charlie.cancel();
    setLoading(false);
  };

  const copyOutput = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = async (format) => {
    setExportStatus({ format, state: "working" });
    const meta = {
      clientName: `${form.prenomClient} ${form.nomClient}`.trim() || "Client",
      cabinet: form.nomCabinet,
      orias: form.orias,
      date: new Date().toLocaleDateString("fr-FR"),
    };
    const res = await window.charlie.export(format, output, meta);
    if (res.canceled) {
      setExportStatus(null);
      return;
    }
    if (!res.ok) {
      setExportStatus({ format, state: "error", error: res.error });
      return;
    }
    setExportStatus({ format, state: "done", path: res.path });
    setTimeout(() => setExportStatus(null), 4000);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif" }}>
      <Header onOpenLibrary={onOpenLibrary} />

      <div style={{ maxWidth: 860, margin: "0 auto", padding: "24px 16px" }}>
        {step === "form" && (
          <>
            <RgpdBanner />

            <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
              <button onClick={() => setForm(DEMO_FORM)} style={demoBtn} title="Pré-remplir avec un exemple complet">
                🧪 Charger un exemple
              </button>
            </div>

            <button onClick={() => setShowImportClient(true)} style={importBtn}>
              <span style={{ fontSize: 18 }}>📄</span>
              <span>
                <strong>Importer une fiche client</strong>
                <span style={{ display: "block", fontSize: 11, color: "#64748b", fontWeight: 400 }}>
                  Collez une note ou importez un PDF — Charlie remplit le formulaire automatiquement
                </span>
              </span>
            </button>

            {showImportClient && <ImportClient onClose={() => setShowImportClient(false)} onApply={applyClientData} />}

            <Section title="Informations client" icon="👤">
              <Grid>
                <Field label="Prénom" value={form.prenomClient} onChange={(v) => updateField("prenomClient", v)} placeholder="ex: Pierre" />
                <Field label="Nom" value={form.nomClient} onChange={(v) => updateField("nomClient", v)} placeholder="ex: Martin" />
                <Field label="Date de naissance" value={form.dateNaissance} onChange={(v) => updateField("dateNaissance", v)} placeholder="ex: 14/03/1972" />
                <Field label="Situation familiale" value={form.situation} onChange={(v) => updateField("situation", v)} placeholder="ex: marié, 2 enfants" />
                <Field label="Nombre d'enfants" value={form.enfants} onChange={(v) => updateField("enfants", v)} placeholder="ex: 2" />
                <Field label="Profession" value={form.profession} onChange={(v) => updateField("profession", v)} placeholder="ex: directeur financier" />
                <Select label="Profil de risque MIF2" value={form.profilRisque} onChange={(v) => updateField("profilRisque", v)} options={profils} />
                <Field label="Horizon d'investissement (années)" value={form.horizon} onChange={(v) => updateField("horizon", v)} placeholder="ex: 10" />
                <Field label="Objectif principal" value={form.objectif} onChange={(v) => updateField("objectif", v)} placeholder="ex: retraite, transmission" />
                <Field label="Objectif secondaire" value={form.objectifSecondaire} onChange={(v) => updateField("objectifSecondaire", v)} placeholder="ex: revenus complémentaires" />
              </Grid>
            </Section>

            <Section title="Patrimoine existant" icon="💼">
              <Grid>
                <Field label="Patrimoine total" value={form.patrimoineTotal} onChange={(v) => updateField("patrimoineTotal", v)} placeholder="ex: 1 250 000" />
                <Field label="Assurance-vie existante" value={form.assuranceVie} onChange={(v) => updateField("assuranceVie", v)} placeholder="ex: 320 000" />
                <Field label="Épargne bancaire" value={form.epargne} onChange={(v) => updateField("epargne", v)} placeholder="ex: 145 000" />
                <Field label="Immobilier locatif" value={form.immobilier} onChange={(v) => updateField("immobilier", v)} placeholder="ex: 420 000" />
                <Field label="Dettes en cours" value={form.dettes} onChange={(v) => updateField("dettes", v)} placeholder="ex: 78 500" />
                <Field label="Montant à investir" value={form.montantInvestir} onChange={(v) => updateField("montantInvestir", v)} placeholder="ex: 200 000" hint="Montant de cette proposition" />
              </Grid>
            </Section>

            <Section title="Produits à recommander" icon="📊">
              {form.produits.filter((p) => p.nom).length > 0 ? (
                form.produits.map((p, i) => {
                  if (!p.nom) return null;
                  return (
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
                  );
                })
              ) : (
                <div style={{ padding: 20, background: "#f8fafc", borderRadius: 10, textAlign: "center", color: "#94a3b8", fontSize: 13, marginBottom: 12 }}>
                  Aucun produit sélectionné. Ajoutez-en depuis votre bibliothèque ou importez un DICI.
                </div>
              )}

              <ProductPicker
                onPick={(product) => {
                  setForm((f) => {
                    const empty = f.produits.findIndex((p) => !p.nom);
                    if (empty >= 0) {
                      const next = [...f.produits];
                      next[empty] = product;
                      return { ...f, produits: next };
                    }
                    return { ...f, produits: [...f.produits, product] };
                  });
                }}
              />
            </Section>

            <Section title="Cabinet & format de sortie" icon="🏢">
              <Grid>
                <Field label="Nom du cabinet" value={form.nomCabinet} onChange={(v) => updateField("nomCabinet", v)} placeholder="ex: Cabinet Dupont Patrimoine" />
                <Field label="Numéro ORIAS" value={form.orias} onChange={(v) => updateField("orias", v)} placeholder="ex: 12 345 678" />
              </Grid>
              <Select
                label="Format de sortie"
                value={form.format}
                onChange={(v) => updateField("format", v)}
                options={[
                  { value: "ppt", label: "PowerPoint — slides structurées pour présentation client" },
                  { value: "word", label: "Word — document complet pour envoi ou archivage" },
                ]}
              />
              <div style={{ marginBottom: 0 }}>
                <label style={lbl}>Instructions complémentaires (optionnel)</label>
                <textarea
                  value={form.instructions}
                  onChange={(e) => updateField("instructions", e.target.value)}
                  placeholder="ex: Insister sur la dimension ESG, ton très pédagogique, simulation sur 10 ans..."
                  style={{ ...inp, minHeight: 80, resize: "vertical" }}
                />
              </div>
            </Section>

            <button
              onClick={handleGenerate}
              disabled={loading || !form.nomClient || !form.montantInvestir || form.produits[0].nom === ""}
              style={{
                width: "100%", padding: "16px", background: loading ? "#94a3b8" : "linear-gradient(135deg, #3b82f6, #8b5cf6)",
                border: "none", borderRadius: 12, color: "#fff", fontSize: 16, fontWeight: 700, cursor: loading ? "not-allowed" : "pointer",
                boxShadow: "0 4px 14px rgba(59,130,246,0.4)",
              }}
            >
              {loading ? "Génération en cours..." : "Générer la proposition d'investissement"}
            </button>

            {error && (
              <div style={{ marginTop: 12, background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: 16 }}>
                <div style={{ fontWeight: 700, color: "#dc2626", marginBottom: 4 }}>Erreur</div>
                <div style={{ fontSize: 13, color: "#ef4444" }}>{error}</div>
              </div>
            )}
          </>
        )}

        {step === "result" && (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 16, alignItems: "center", flexWrap: "wrap" }}>
              <button onClick={() => { setStep("form"); setOutput(""); }} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 16px", fontSize: 13, color: "#64748b", cursor: "pointer" }}>
                ← Modifier
              </button>

              {!loading && output && (
                <>
                  <button onClick={() => handleExport("pptx")} disabled={exportStatus?.state === "working"} style={exportBtn}>
                    {exportStatus?.format === "pptx" && exportStatus?.state === "working" ? "..." : "📊 PowerPoint"}
                  </button>
                  <button onClick={() => handleExport("docx")} disabled={exportStatus?.state === "working"} style={exportBtn}>
                    {exportStatus?.format === "docx" && exportStatus?.state === "working" ? "..." : "📝 Word"}
                  </button>
                  <button onClick={() => handleExport("pdf")} disabled={exportStatus?.state === "working"} style={exportBtn}>
                    {exportStatus?.format === "pdf" && exportStatus?.state === "working" ? "..." : "📄 PDF"}
                  </button>
                  <button onClick={copyOutput} style={{ background: copied ? "#22c55e" : "transparent", border: "1px solid " + (copied ? "#22c55e" : "#e2e8f0"), borderRadius: 8, padding: "8px 14px", fontSize: 13, color: copied ? "#fff" : "#64748b", cursor: "pointer", fontWeight: 600 }}>
                    {copied ? "✓ Copié" : "Copier texte"}
                  </button>
                </>
              )}

              {loading && (
                <button onClick={cancelGeneration} style={{ background: "#fee2e2", border: "none", borderRadius: 8, padding: "8px 16px", fontSize: 13, color: "#ef4444", cursor: "pointer", fontWeight: 600 }}>
                  Annuler
                </button>
              )}
            </div>

            {exportStatus?.state === "done" && (
              <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: 12, marginBottom: 16, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, color: "#15803d" }}>✓ Fichier enregistré</span>
                <button onClick={() => window.charlie.revealFile(exportStatus.path)} style={{ background: "#fff", border: "1px solid #bbf7d0", borderRadius: 6, padding: "4px 10px", fontSize: 12, color: "#15803d", cursor: "pointer", fontWeight: 600 }}>
                  Afficher dans le Finder
                </button>
              </div>
            )}

            {exportStatus?.state === "error" && (
              <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: 12, marginBottom: 16, fontSize: 13, color: "#dc2626" }}>
                Erreur d'export : {exportStatus.error}
              </div>
            )}

            <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 24 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16, paddingBottom: 16, borderBottom: "1px solid #f1f5f9" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: loading ? "#f59e0b" : "#22c55e", animation: loading ? "pulse 1s infinite" : "none" }}></div>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#64748b" }}>
                  {loading ? "Charlie rédige votre proposition..." : "Proposition générée — vérifiez avant envoi client"}
                </span>
              </div>
              <div
                ref={outputRef}
                style={{ whiteSpace: "pre-wrap", fontSize: 14, lineHeight: 1.8, color: "#1e293b", maxHeight: 600, overflowY: "auto", fontFamily: "ui-monospace, SFMono-Regular, monospace" }}
              >
                {output || <span style={{ color: "#94a3b8" }}>La proposition apparaîtra ici...</span>}
              </div>
            </div>

            <div style={{ marginTop: 12, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: 14 }}>
              <div style={{ fontWeight: 600, fontSize: 13, color: "#92400e", marginBottom: 4 }}>Contrôle obligatoire avant envoi</div>
              <div style={{ fontSize: 12, color: "#b45309" }}>Vérifiez les chiffres (performances, frais) sur les DICI officiels. Charlie génère — vous validez. La responsabilité du conseil reste la vôtre.</div>
            </div>
          </div>
        )}

        <Footer />
      </div>

      <style>{`
        * { box-sizing: border-box; }
        input:focus, select:focus, textarea:focus { border-color: #3b82f6 !important; box-shadow: 0 0 0 3px rgba(59,130,246,0.1); }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </div>
  );
}

function Header({ onOpenLibrary }) {
  return (
    <div style={{ background: "#0f172a", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>⚡</div>
        <div>
          <div style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>Charlie CGP</div>
          <div style={{ color: "#94a3b8", fontSize: 11 }}>Propositions d'investissement · Local · RGPD</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        {onOpenLibrary && (
          <button
            onClick={onOpenLibrary}
            style={{ background: "transparent", border: "1px solid #334155", color: "#cbd5e1", padding: "6px 14px", borderRadius: 8, fontSize: 12, cursor: "pointer", fontWeight: 600 }}
          >
            📚 Bibliothèque
          </button>
        )}
        <button
          onClick={() => window.charlie.openExternal("https://charlie.fr")}
          style={{ background: "transparent", border: "1px solid #334155", color: "#cbd5e1", padding: "6px 14px", borderRadius: 8, fontSize: 12, cursor: "pointer", fontWeight: 600 }}
        >
          Découvrir CHARLIE →
        </button>
      </div>
    </div>
  );
}

function RgpdBanner() {
  return (
    <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: "12px 16px", marginBottom: 20, display: "flex", gap: 10, alignItems: "flex-start" }}>
      <span style={{ fontSize: 18, flexShrink: 0 }}>🔒</span>
      <div>
        <div style={{ fontWeight: 600, fontSize: 13, color: "#1e40af", marginBottom: 2 }}>Utilisez les vrais noms et chiffres de vos clients</div>
        <div style={{ fontSize: 12, color: "#3b82f6" }}>Charlie tourne 100% en local. Aucune donnée ne quitte votre ordinateur. Le traitement est équivalent à votre Excel ou Word — vous n'avez pas besoin d'anonymiser.</div>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <div style={{ textAlign: "center", padding: "32px 0 16px", color: "#94a3b8", fontSize: 12 }}>
      Propulsé par{" "}
      <a
        onClick={(e) => { e.preventDefault(); window.charlie.openExternal("https://charlie.fr"); }}
        href="#"
        style={{ color: "#3b82f6", fontWeight: 600, textDecoration: "none", cursor: "pointer" }}
      >
        CHARLIE
      </a>
      {" "}— l'IA des conseillers en gestion de patrimoine
    </div>
  );
}

function Section({ title, icon, children }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20, marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 16 }}>
        <span style={{ fontSize: 18 }}>{icon}</span>
        <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#0f172a" }}>{title}</h3>
      </div>
      {children}
    </div>
  );
}

function Grid({ children, cols = 2 }) {
  return <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: "0 16px" }}>{children}</div>;
}

function Field({ label, value, onChange, placeholder, type = "text", hint }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={lbl}>{label}</label>
      {hint && <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>{hint}</div>}
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} style={inp} />
    </div>
  );
}

function Select({ label, value, onChange, options }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={lbl}>{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={inp}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

const lbl = { display: "block", fontSize: 12, fontWeight: 600, color: "#64748b", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" };
const inp = { width: "100%", padding: "8px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, color: "#1e293b", background: "#fff", boxSizing: "border-box", outline: "none" };
const importBtn = { background: "linear-gradient(135deg, #eff6ff, #f5f3ff)", border: "1px solid #c7d2fe", borderRadius: 12, padding: "14px 18px", marginBottom: 16, width: "100%", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", textAlign: "left" };
const exportBtn = { background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", border: "none", borderRadius: 8, padding: "8px 14px", fontSize: 13, color: "#fff", cursor: "pointer", fontWeight: 600 };
const demoBtn = { background: "transparent", border: "1px dashed #cbd5e1", borderRadius: 6, padding: "4px 12px", fontSize: 11, color: "#64748b", cursor: "pointer", fontWeight: 600 };
