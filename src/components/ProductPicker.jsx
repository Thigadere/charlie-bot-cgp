import { useEffect, useState, useRef } from "react";
import ImportProduct from "./ImportProduct.jsx";

export default function ProductPicker({ onPick }) {
  const [open, setOpen] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [library, setLibrary] = useState([]);
  const [search, setSearch] = useState("");
  const wrapRef = useRef(null);

  useEffect(() => {
    if (showSearch) window.charlie.library.list().then(setLibrary);
  }, [showSearch]);

  useEffect(() => {
    const onClick = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setShowSearch(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handlePick = (product) => {
    const { id, createdAt, updatedAt, ...clean } = product;
    onPick(clean);
    setOpen(false);
    setShowSearch(false);
    setSearch("");
  };

  const filtered = library.filter((p) =>
    !search.trim() || p.nom.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <button onClick={() => setOpen((o) => !o)} style={trigger}>
        + Ajouter un produit
      </button>

      {open && !showSearch && (
        <div style={menu}>
          <button onClick={() => setShowSearch(true)} style={menuItem}>
            <span style={menuIcon}>📚</span>
            <div>
              <div style={menuTitle}>Depuis ma bibliothèque</div>
              <div style={menuDesc}>Choisir un produit déjà enregistré</div>
            </div>
          </button>
          <button onClick={() => { setOpen(false); setShowImport(true); }} style={menuItem}>
            <span style={menuIcon}>📄</span>
            <div>
              <div style={menuTitle}>Importer un DICI</div>
              <div style={menuDesc}>PDF ou texte — Charlie extrait les infos</div>
            </div>
          </button>
          <button onClick={() => { setOpen(false); onPick(EMPTY); }} style={menuItem}>
            <span style={menuIcon}>✏️</span>
            <div>
              <div style={menuTitle}>Saisie manuelle</div>
              <div style={menuDesc}>Remplir les champs un par un</div>
            </div>
          </button>
        </div>
      )}

      {open && showSearch && (
        <div style={searchMenu}>
          <input
            autoFocus
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher dans la bibliothèque..."
            style={searchInp}
          />
          {filtered.length === 0 ? (
            <div style={{ padding: 20, textAlign: "center", color: "#94a3b8", fontSize: 13 }}>
              {library.length === 0 ? "Votre bibliothèque est vide." : "Aucun résultat."}
            </div>
          ) : (
            <div style={{ maxHeight: 280, overflowY: "auto" }}>
              {filtered.map((p) => (
                <button key={p.id} onClick={() => handlePick(p)} style={resultRow}>
                  <div style={{ flex: 1, textAlign: "left", minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.nom}</div>
                    <div style={{ fontSize: 11, color: "#64748b" }}>
                      {p.type} · Risque {p.risque || "?"}/7 · Frais {p.frais || "?"}%
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
          <button onClick={() => setShowSearch(false)} style={{ ...resultRow, color: "#64748b", borderTop: "1px solid #f1f5f9" }}>
            ← Retour
          </button>
        </div>
      )}

      {showImport && (
        <ImportProduct
          onClose={() => setShowImport(false)}
          onApply={(data) => onPick(data)}
        />
      )}
    </div>
  );
}

const EMPTY = { nom: "", type: "opcvm", risque: "", perf1an: "", perf3ans: "", frais: "", horizon: "", description: "" };

const trigger = { background: "#eff6ff", border: "1px dashed #93c5fd", borderRadius: 8, padding: "10px 16px", fontSize: 13, color: "#3b82f6", cursor: "pointer", width: "100%", fontWeight: 600 };
const menu = { position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, boxShadow: "0 10px 30px rgba(15,23,42,0.1)", zIndex: 50, overflow: "hidden" };
const menuItem = { display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", width: "100%", background: "transparent", border: "none", cursor: "pointer", textAlign: "left", borderBottom: "1px solid #f1f5f9" };
const menuIcon = { fontSize: 22 };
const menuTitle = { fontSize: 13, fontWeight: 700, color: "#0f172a" };
const menuDesc = { fontSize: 11, color: "#64748b", marginTop: 1 };
const searchMenu = { position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, boxShadow: "0 10px 30px rgba(15,23,42,0.1)", zIndex: 50, overflow: "hidden" };
const searchInp = { width: "100%", padding: "12px 14px", border: "none", borderBottom: "1px solid #f1f5f9", fontSize: 13, outline: "none", boxSizing: "border-box" };
const resultRow = { display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", width: "100%", background: "transparent", border: "none", cursor: "pointer", textAlign: "left", borderBottom: "1px solid #f8fafc", fontSize: 13 };
