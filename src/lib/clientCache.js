// Cache mémoire de session du dernier client utilisé.
// Pas de persistance : si tu fermes l'app, tout est oublié.
// Permet de pré-remplir les données client en passant d'un type de doc à un autre
// sans avoir à re-saisir ou ré-importer.

const CLIENT_KEYS = [
  "prenomClient",
  "nomClient",
  "dateNaissance",
  "situation",
  "enfants",
  "profession",
  "profilRisque",
  "horizon",
  "objectif",
  "objectifSecondaire",
  "patrimoineTotal",
  "assuranceVie",
  "epargne",
  "immobilier",
  "dettes",
  "montantInvestir",
];

const CABINET_KEYS = ["nomCabinet", "orias"];

let cached = null;

export function getCachedClient() {
  return cached;
}

export function setCachedClient(formData) {
  if (!formData) return;
  const snapshot = {};
  for (const k of [...CLIENT_KEYS, ...CABINET_KEYS]) {
    if (formData[k] !== undefined) snapshot[k] = formData[k];
  }
  // On ne cache que si le nom client est rempli (sinon données vides bruyantes)
  if (snapshot.nomClient && snapshot.nomClient.trim()) {
    cached = snapshot;
  }
}

export function applyCachedClientTo(formData) {
  if (!cached) return formData;
  const merged = { ...formData };
  for (const k of [...CLIENT_KEYS, ...CABINET_KEYS]) {
    // Le cache ne remplace que si le champ actuel est vide
    if (!merged[k] && cached[k]) merged[k] = cached[k];
  }
  return merged;
}

export function clearClientCache() {
  cached = null;
}
