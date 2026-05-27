import { useState } from "react";

export default function EmailCapture({ onSubmit }) {
  const [email, setEmail] = useState("");
  const [nom, setNom] = useState("");
  const [cabinet, setCabinet] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && nom.trim();

  const handle = async (e) => {
    e.preventDefault();
    if (!valid) return;
    setSubmitting(true);
    await onSubmit({ email: email.trim(), nom: nom.trim(), cabinet: cabinet.trim() });
  };

  return (
    <div style={shell}>
      <div style={card}>
        <div style={brand}>
          <div style={logo}>⚡</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 18, color: "#0f172a" }}>Charlie CGP</div>
            <div style={{ fontSize: 12, color: "#64748b" }}>Propositions d'investissement · 100% local · RGPD</div>
          </div>
        </div>

        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", margin: "24px 0 8px" }}>Bienvenue</h1>
        <p style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, margin: "0 0 24px" }}>
          Charlie est un outil gratuit propulsé par <strong>CHARLIE</strong>. Quelques infos pour commencer — vos données restent sur votre ordinateur, seuls vos contacts ci-dessous nous parviennent.
        </p>

        <form onSubmit={handle}>
          <Field label="Nom complet" value={nom} onChange={setNom} placeholder="Jean Dupont" required />
          <Field label="Email professionnel" value={email} onChange={setEmail} placeholder="jean@cabinet-dupont.fr" type="email" required />
          <Field label="Nom du cabinet (optionnel)" value={cabinet} onChange={setCabinet} placeholder="Cabinet Dupont Patrimoine" />

          <button type="submit" disabled={!valid || submitting} style={{ ...cta, opacity: !valid || submitting ? 0.5 : 1, cursor: !valid || submitting ? "not-allowed" : "pointer" }}>
            {submitting ? "..." : "Accéder à Charlie"}
          </button>
        </form>

        <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 16, lineHeight: 1.5 }}>
          En continuant vous acceptez de recevoir occasionnellement des emails de CHARLIE (désinscription en 1 clic). Vos données patrimoniales ne sortent jamais de votre machine.
        </p>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = "text", required }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#64748b", marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        style={{ width: "100%", padding: "10px 12px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, color: "#1e293b", background: "#fff", boxSizing: "border-box", outline: "none" }}
      />
    </div>
  );
}

const shell = { minHeight: "100vh", background: "linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif" };
const card = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 32, maxWidth: 440, width: "100%", boxShadow: "0 10px 40px rgba(15,23,42,0.08)" };
const brand = { display: "flex", alignItems: "center", gap: 12 };
const logo = { width: 40, height: 40, background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 };
const cta = { width: "100%", padding: "14px", background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", border: "none", borderRadius: 10, color: "#fff", fontSize: 15, fontWeight: 700, marginTop: 8, transition: "opacity 0.2s" };
