import { useEffect, useState } from "react";
import EmailCapture from "./screens/EmailCapture.jsx";
import Setup from "./screens/Setup.jsx";
import Form from "./screens/Form.jsx";
import Library from "./screens/Library.jsx";

const STORAGE_KEY = "charlie-cgp-lead";

export default function App() {
  const [screen, setScreen] = useState("loading");
  const [fatalError, setFatalError] = useState("");

  useEffect(() => {
    window.charlie?.onFatal((msg) => setFatalError(msg));
  }, []);

  useEffect(() => {
    (async () => {
      const lead = localStorage.getItem(STORAGE_KEY);
      if (!lead) {
        setScreen("email");
        return;
      }
      const status = await window.charlie.status();
      if (!status.running) {
        setScreen("email");
        return;
      }
      setScreen(status.hasModel ? "form" : "setup");
    })();
  }, []);

  if (fatalError) return <FatalScreen message={fatalError} />;

  if (screen === "loading") return <Splash message="Démarrage..." />;

  if (screen === "email") {
    return (
      <EmailCapture
        onSubmit={async (lead) => {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(lead));
          window.charlie.submitLead(lead);
          const status = await window.charlie.status();
          setScreen(status.hasModel ? "form" : "setup");
        }}
      />
    );
  }

  if (screen === "setup") return <Setup onDone={() => setScreen("form")} />;

  if (screen === "library") return <Library onBack={() => setScreen("form")} />;

  return <Form onOpenLibrary={() => setScreen("library")} />;
}

function Splash({ message }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", background: "#f8fafc", fontFamily: "system-ui, sans-serif", color: "#64748b" }}>
      {message}
    </div>
  );
}

function FatalScreen({ message }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", background: "#f8fafc", fontFamily: "system-ui, sans-serif", padding: 24, textAlign: "center" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>⚠️</div>
      <div style={{ fontSize: 18, fontWeight: 700, color: "#0f172a", marginBottom: 8 }}>Le moteur IA n'a pas pu démarrer</div>
      <div style={{ fontSize: 14, color: "#64748b", maxWidth: 480, marginBottom: 24 }}>{message}</div>
      <div style={{ fontSize: 13, color: "#94a3b8" }}>Essayez de redémarrer l'application. Si le problème persiste, contactez le support.</div>
    </div>
  );
}
