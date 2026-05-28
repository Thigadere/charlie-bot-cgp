import { useState } from "react";
import ImportClient from "./ImportClient.jsx";
import { Field, Select, Grid, Section } from "./Inputs.jsx";

const PROFILS = [
  { value: "prudent", label: "Prudent (1-3/7)" },
  { value: "equilibre", label: "Équilibré (4/7)" },
  { value: "dynamique", label: "Dynamique (5-6/7)" },
  { value: "offensif", label: "Offensif (7/7)" },
];

export default function ClientSection({ form, onUpdate, includePatrimoine = true }) {
  const [showImport, setShowImport] = useState(false);

  const apply = (data) => {
    const next = { ...form };
    for (const k of Object.keys(data)) {
      if (data[k] && String(data[k]).trim()) next[k] = String(data[k]);
    }
    onUpdate(next);
  };

  return (
    <>
      <button onClick={() => setShowImport(true)} style={importBtn}>
        <span style={{ fontSize: 18 }}>📄</span>
        <span>
          <strong>Importer une fiche client</strong>
          <span style={{ display: "block", fontSize: 11, color: "#64748b", fontWeight: 400 }}>
            Collez une note ou importez un PDF — Charlie remplit le formulaire automatiquement
          </span>
        </span>
      </button>

      {showImport && <ImportClient onClose={() => setShowImport(false)} onApply={apply} />}

      <Section title="Informations client" icon="👤">
        <Grid>
          <Field label="Prénom" value={form.prenomClient} onChange={(v) => onUpdate({ ...form, prenomClient: v })} placeholder="ex: Pierre" />
          <Field label="Nom" value={form.nomClient} onChange={(v) => onUpdate({ ...form, nomClient: v })} placeholder="ex: Martin" />
          <Field label="Date de naissance" value={form.dateNaissance} onChange={(v) => onUpdate({ ...form, dateNaissance: v })} placeholder="ex: 14/03/1972" />
          <Field label="Situation familiale" value={form.situation} onChange={(v) => onUpdate({ ...form, situation: v })} placeholder="ex: marié, 2 enfants" />
          <Field label="Nombre d'enfants" value={form.enfants} onChange={(v) => onUpdate({ ...form, enfants: v })} placeholder="ex: 2" />
          <Field label="Profession" value={form.profession} onChange={(v) => onUpdate({ ...form, profession: v })} placeholder="ex: directeur financier" />
          <Select label="Profil de risque MIF2" value={form.profilRisque} onChange={(v) => onUpdate({ ...form, profilRisque: v })} options={PROFILS} />
          <Field label="Horizon d'investissement (années)" value={form.horizon} onChange={(v) => onUpdate({ ...form, horizon: v })} placeholder="ex: 10" />
          <Field label="Objectif principal" value={form.objectif} onChange={(v) => onUpdate({ ...form, objectif: v })} placeholder="ex: retraite, transmission" />
          <Field label="Objectif secondaire" value={form.objectifSecondaire} onChange={(v) => onUpdate({ ...form, objectifSecondaire: v })} placeholder="ex: revenus complémentaires" />
        </Grid>
      </Section>

      {includePatrimoine && (
        <Section title="Patrimoine existant" icon="💼">
          <Grid>
            <Field label="Patrimoine total" value={form.patrimoineTotal} onChange={(v) => onUpdate({ ...form, patrimoineTotal: v })} placeholder="ex: 1 250 000" />
            <Field label="Assurance-vie existante" value={form.assuranceVie} onChange={(v) => onUpdate({ ...form, assuranceVie: v })} placeholder="ex: 320 000" />
            <Field label="Épargne bancaire" value={form.epargne} onChange={(v) => onUpdate({ ...form, epargne: v })} placeholder="ex: 145 000" />
            <Field label="Immobilier locatif" value={form.immobilier} onChange={(v) => onUpdate({ ...form, immobilier: v })} placeholder="ex: 420 000" />
            <Field label="Dettes en cours" value={form.dettes} onChange={(v) => onUpdate({ ...form, dettes: v })} placeholder="ex: 78 500" />
            <Field label="Montant à investir" value={form.montantInvestir} onChange={(v) => onUpdate({ ...form, montantInvestir: v })} placeholder="ex: 200 000" hint="Montant de cette proposition" />
          </Grid>
        </Section>
      )}
    </>
  );
}

const importBtn = { background: "linear-gradient(135deg, #eff6ff, #f5f3ff)", border: "1px solid #c7d2fe", borderRadius: 12, padding: "14px 18px", marginBottom: 16, width: "100%", display: "flex", alignItems: "center", gap: 14, cursor: "pointer", textAlign: "left" };
