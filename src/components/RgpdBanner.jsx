export default function RgpdBanner({ message }) {
  return (
    <div style={shell}>
      <span style={{ fontSize: 18, flexShrink: 0 }}>🔒</span>
      <div>
        <div style={title}>Utilisez les vrais noms et chiffres de vos clients</div>
        <div style={body}>{message || "Charlie tourne 100% en local. Aucune donnée ne quitte votre ordinateur. Le traitement est équivalent à votre Excel ou Word — vous n'avez pas besoin d'anonymiser."}</div>
      </div>
    </div>
  );
}

const shell = { background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: "12px 16px", marginBottom: 20, display: "flex", gap: 10, alignItems: "flex-start" };
const title = { fontWeight: 600, fontSize: 13, color: "#1e40af", marginBottom: 2 };
const body = { fontSize: 12, color: "#3b82f6" };
