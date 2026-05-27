import { useEffect, useState } from "react";
import ImportProduct from "../components/ImportProduct.jsx";

export default function Library({ onBack }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");

  const refresh = async () => {
    setLoading(true);
    const list = await window.charlie.library.list();
    setProducts(list);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, []);

  const handleSave = async (data) => {
    if (editing) {
      await window.charlie.library.update(editing.id, data);
    } else {
      await window.charlie.library.add(data);
    }
    setEditing(null);
    setShowAdd(false);
    refresh();
  };

  const handleDelete = async (id) => {
    if (!confirm("Supprimer ce produit de la bibliothèque ?")) return;
    await window.charlie.library.remove(id);
    refresh();
  };

  const filtered = products.filter((p) =>
    !search.trim() || p.nom.toLowerCase().includes(search.toLowerCase()) || p.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif" }}>
      <div style={header}>
        <button onClick={onBack} style={backBtn}>← Retour</button>
        <h1 style={{ margin: 0, color: "#fff", fontSize: 18 }}>Ma bibliothèque produits</h1>
        <button onClick={() => window.charlie.library.revealFolder()} style={backBtn}>📁 Ouvrir le dossier</button>
      </div>

      <div style={{ maxWidth: 980, margin: "0 auto", padding: "24px 16px" }}>
        <div style={toolbar}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher..."
            style={searchInp}
          />
          <button onClick={() => setShowAdd(true)} style={addBtn}>+ Ajouter un produit</button>
        </div>

        {loading ? (
          <div style={empty}>Chargement...</div>
        ) : filtered.length === 0 ? (
          <div style={empty}>
            {products.length === 0
              ? "Votre bibliothèque est vide. Ajoutez votre premier produit pour l'utiliser dans vos propositions."
              : "Aucun produit ne correspond à votre recherche."}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
            {filtered.map((p) => (
              <div key={p.id} style={card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: "#0f172a", lineHeight: 1.3 }}>{p.nom}</div>
                  <span style={typeBadge}>{p.type}</span>
                </div>
                <div style={{ fontSize: 12, color: "#64748b", margin: "6px 0 12px" }}>
                  Risque {p.risque || "?"}/7 · Horizon {p.horizon || "?"} ans · Frais {p.frais || "?"}%
                </div>
                {p.description && (
                  <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.5, marginBottom: 12, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                    {p.description}
                  </div>
                )}
                <div style={{ display: "flex", gap: 6 }}>
                  <button onClick={() => setEditing(p)} style={miniBtn}>Modifier</button>
                  <button onClick={() => handleDelete(p.id)} style={delBtn}>Supprimer</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {(showAdd || editing) && (
        <ImportProduct
          initial={editing}
          onClose={() => { setShowAdd(false); setEditing(null); }}
          onApply={handleSave}
        />
      )}
    </div>
  );
}

const header = { background: "#0f172a", padding: "16px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 };
const backBtn = { background: "transparent", border: "1px solid #334155", color: "#cbd5e1", padding: "6px 14px", borderRadius: 8, fontSize: 12, cursor: "pointer", fontWeight: 600 };
const toolbar = { display: "flex", gap: 12, marginBottom: 20 };
const searchInp = { flex: 1, padding: "10px 14px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 14, background: "#fff", outline: "none" };
const addBtn = { background: "linear-gradient(135deg, #3b82f6, #8b5cf6)", color: "#fff", border: "none", padding: "10px 20px", borderRadius: 8, fontSize: 14, fontWeight: 700, cursor: "pointer" };
const empty = { background: "#fff", border: "1px dashed #e2e8f0", borderRadius: 12, padding: 40, textAlign: "center", color: "#94a3b8", fontSize: 14 };
const card = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 10, padding: 14 };
const typeBadge = { background: "#f1f5f9", color: "#475569", padding: "2px 8px", borderRadius: 4, fontSize: 10, fontWeight: 700, textTransform: "uppercase", whiteSpace: "nowrap" };
const miniBtn = { background: "#f8fafc", border: "1px solid #e2e8f0", padding: "6px 10px", borderRadius: 6, fontSize: 12, color: "#475569", cursor: "pointer", fontWeight: 600, flex: 1 };
const delBtn = { background: "#fef2f2", border: "1px solid #fecaca", padding: "6px 10px", borderRadius: 6, fontSize: 12, color: "#dc2626", cursor: "pointer", fontWeight: 600 };
