import Header from "../components/Header.jsx";

export default function Home({ onNavigate, hasCachedClient, cachedClientName }) {
  return (
    <div style={shell}>
      <Header showLibraryBtn={false} />

      <div style={container}>
        <div style={hero}>
          <h1 style={{ margin: "0 0 8px", fontSize: 32, color: "#0f172a", fontWeight: 800 }}>Bonjour 👋</h1>
          <p style={{ margin: 0, color: "#64748b", fontSize: 16 }}>
            Que voulez-vous générer aujourd'hui ?
          </p>
          {hasCachedClient && (
            <div style={pill}>
              💡 Dernier client utilisé : <strong>{cachedClientName}</strong> — les sections client seront pré-remplies.
            </div>
          )}
        </div>

        <div style={grid}>
          <Card
            icon="📊"
            color="#3b82f6"
            title="Proposition d'investissement"
            description="Proposez une allocation de produits financiers à votre client. Sortie PowerPoint, Word ou PDF."
            badge="Le plus utilisé"
            onClick={() => onNavigate("proposal")}
          />
          <Card
            icon="📋"
            color="#8b5cf6"
            title="Fiche conseil DDA"
            description="Formalisez le conseil donné. Obligatoire au titre de la DDA et MIF2. Document de défense ACPR."
            onClick={() => onNavigate("conseil")}
          />
          <Card
            icon="📝"
            color="#10b981"
            title="Compte-rendu de RDV"
            description="Résumez un rendez-vous client. Sujets abordés, décisions prises, actions à mener."
            onClick={() => onNavigate("meeting")}
          />
          <Card
            icon="📚"
            color="#f59e0b"
            title="Ma bibliothèque produits"
            description="Gérez vos produits financiers réutilisables. Import DICI automatique."
            onClick={() => onNavigate("library")}
          />
        </div>

        <div style={footer}>
          Propulsé par{" "}
          <a onClick={(e) => { e.preventDefault(); window.charlie.openExternal("https://charlie.fr"); }} href="#" style={{ color: "#3b82f6", fontWeight: 600, textDecoration: "none", cursor: "pointer" }}>
            CHARLIE
          </a>
          {" "}— l'IA des conseillers en gestion de patrimoine
        </div>
      </div>
    </div>
  );
}

function Card({ icon, color, title, description, badge, onClick }) {
  return (
    <button onClick={onClick} style={{ ...card, borderColor: "#e2e8f0" }}
      onMouseEnter={(e) => { e.currentTarget.style.borderColor = color; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = `0 8px 24px ${color}22`; }}
      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
    >
      <div style={{ ...iconWrap, background: color + "15", color }}>{icon}</div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
          <h3 style={{ margin: 0, fontSize: 16, color: "#0f172a", fontWeight: 700 }}>{title}</h3>
          {badge && <span style={{ ...badgeStyle, background: color + "15", color }}>{badge}</span>}
        </div>
        <p style={{ margin: 0, fontSize: 13, color: "#64748b", lineHeight: 1.5 }}>{description}</p>
      </div>
    </button>
  );
}

const shell = { minHeight: "100vh", background: "#f8fafc", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif" };
const container = { maxWidth: 860, margin: "0 auto", padding: "40px 16px" };
const hero = { marginBottom: 32 };
const pill = { display: "inline-block", marginTop: 12, padding: "6px 12px", background: "#fef3c7", color: "#92400e", borderRadius: 16, fontSize: 12, fontWeight: 500 };
const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 14 };
const card = { background: "#fff", border: "2px solid #e2e8f0", borderRadius: 14, padding: 20, cursor: "pointer", display: "flex", gap: 16, alignItems: "flex-start", textAlign: "left", transition: "all 0.2s ease", fontFamily: "inherit" };
const iconWrap = { width: 48, height: 48, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 };
const badgeStyle = { fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 4, textTransform: "uppercase", letterSpacing: "0.03em" };
const footer = { textAlign: "center", marginTop: 40, color: "#94a3b8", fontSize: 12 };
