export default function Header({ title = "Charlie CGP", subtitle = "Propositions d'investissement · Local · RGPD", onBack, onOpenLibrary, showLibraryBtn = true }) {
  return (
    <div style={shell}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        {onBack && (
          <button onClick={onBack} style={backBtn} title="Retour à l'accueil">←</button>
        )}
        <div style={logo}>⚡</div>
        <div>
          <div style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>{title}</div>
          <div style={{ color: "#94a3b8", fontSize: 11 }}>{subtitle}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        {showLibraryBtn && onOpenLibrary && (
          <button onClick={onOpenLibrary} style={chip}>📚 Bibliothèque</button>
        )}
        <button onClick={() => window.charlie.openExternal("https://charlie.fr")} style={chip}>
          Découvrir CHARLIE →
        </button>
      </div>
    </div>
  );
}

const shell = { background: "#0f172a", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" };
const logo = { width: 32, height: 32, background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 };
const backBtn = { background: "transparent", border: "1px solid #334155", color: "#cbd5e1", width: 32, height: 32, borderRadius: 8, fontSize: 16, cursor: "pointer", fontWeight: 600 };
const chip = { background: "transparent", border: "1px solid #334155", color: "#cbd5e1", padding: "6px 14px", borderRadius: 8, fontSize: 12, cursor: "pointer", fontWeight: 600 };
