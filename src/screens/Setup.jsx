import { useEffect, useState } from "react";

export default function Setup({ onDone }) {
  const [status, setStatus] = useState("Préparation du téléchargement...");
  const [percent, setPercent] = useState(0);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (started) return;
    setStarted(true);
    (async () => {
      try {
        await window.charlie.pullModel((p) => {
          if (p.status) setStatus(p.status);
          if (p.total && p.completed) setPercent(Math.round((p.completed / p.total) * 100));
        });
        onDone();
      } catch (e) {
        setError(e.message);
      }
    })();
  }, [started, onDone]);

  return (
    <div style={shell}>
      <div style={card}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>📦</div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", margin: "0 0 8px" }}>Installation du moteur IA</h1>
        <p style={{ fontSize: 14, color: "#64748b", margin: "0 0 24px" }}>
          Téléchargement unique (~4 Go). Comptez 5 à 15 minutes selon votre connexion. À garder ouvert.
        </p>

        {error ? (
          <div style={errBox}>
            <div style={{ fontWeight: 600, color: "#dc2626", marginBottom: 4 }}>Erreur</div>
            <div style={{ fontSize: 13, color: "#ef4444" }}>{error}</div>
          </div>
        ) : (
          <>
            <div style={barOuter}>
              <div style={{ ...barInner, width: `${percent}%` }} />
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#64748b", marginTop: 8 }}>
              <span>{status}</span>
              <span>{percent}%</span>
            </div>
          </>
        )}

        <p style={{ fontSize: 11, color: "#94a3b8", marginTop: 24, lineHeight: 1.5 }}>
          Mistral 7B — modèle open source édité par Mistral AI (Paris). Une fois installé, Charlie fonctionne sans connexion internet.
        </p>
      </div>
    </div>
  );
}

const shell = { minHeight: "100vh", background: "linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)", display: "flex", alignItems: "center", justifyContent: "center", padding: 24, fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif" };
const card = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 16, padding: 32, maxWidth: 440, width: "100%", boxShadow: "0 10px 40px rgba(15,23,42,0.08)", textAlign: "center" };
const barOuter = { width: "100%", height: 10, background: "#f1f5f9", borderRadius: 5, overflow: "hidden" };
const barInner = { height: "100%", background: "linear-gradient(90deg, #3b82f6, #8b5cf6)", transition: "width 0.3s" };
const errBox = { background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: 16, textAlign: "left" };
