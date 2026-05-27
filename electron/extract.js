import { generateJson } from "./ollama.js";

const CLIENT_SYSTEM = `Tu es un assistant qui extrait des informations patrimoniales depuis un texte (note de RDV, bilan patrimonial, fiche client).

Tu réponds UNIQUEMENT avec un JSON valide respectant ce schéma exact :
{
  "prenomClient": "string",
  "nomClient": "string",
  "dateNaissance": "string (format JJ/MM/AAAA si possible)",
  "situation": "string (ex: marié 2 enfants, célibataire, pacsé)",
  "enfants": "string (nombre)",
  "profession": "string",
  "profilRisque": "prudent | equilibre | dynamique | offensif",
  "horizon": "string (nombre d'années)",
  "objectif": "string",
  "objectifSecondaire": "string",
  "patrimoineTotal": "string (montant en euros, chiffres uniquement)",
  "assuranceVie": "string",
  "epargne": "string",
  "immobilier": "string",
  "dettes": "string",
  "montantInvestir": "string"
}

RÈGLES :
- Pour chaque champ absent du texte, utilise une chaîne vide ""
- N'invente RIEN. Si tu n'es pas sûr, mets ""
- Pour les montants : retire les espaces et le symbole €, garde uniquement les chiffres
- Pour profilRisque : déduis du texte (mots-clés "prudent", "équilibré", "dynamique", "offensif", ou notation /7)
- Pour dateNaissance : si seul l'âge est mentionné, calcule l'année (aujourd'hui - âge) et mets "01/01/AAAA"`;

const PRODUIT_SYSTEM = `Tu es un assistant qui extrait des informations produit depuis un DICI / KIID / fiche produit financier.

Tu réponds UNIQUEMENT avec un JSON valide respectant ce schéma exact :
{
  "nom": "string (nom commercial du produit)",
  "type": "opcvm | etf | scpi | assurance-vie | per | structuré | pe",
  "risque": "string (nombre 1 à 7)",
  "perf1an": "string (pourcentage, chiffres et point décimal uniquement, ex: 6.2)",
  "perf3ans": "string",
  "frais": "string (frais totaux annuels TER, pourcentage)",
  "horizon": "string (horizon recommandé en années)",
  "description": "string (stratégie d'investissement résumée en 2-3 phrases)"
}

RÈGLES :
- Pour chaque champ absent du document, utilise ""
- N'invente AUCUN chiffre. Recopie strictement ce qui est dans le document
- Pour risque : cherche l'indicateur SRRI/SRI (1 à 7)
- Pour frais : prends les frais courants ou TER, pas seulement les frais d'entrée
- Pour type : déduis du nom et de la description`;

export async function extractClientFromText(text) {
  const truncated = text.length > 8000 ? text.slice(0, 8000) + "\n[...texte tronqué...]" : text;
  return generateJson(`TEXTE À ANALYSER :\n\n${truncated}`, CLIENT_SYSTEM);
}

export async function extractProductFromText(text) {
  const truncated = text.length > 8000 ? text.slice(0, 8000) + "\n[...texte tronqué...]" : text;
  return generateJson(`DOCUMENT PRODUIT À ANALYSER :\n\n${truncated}`, PRODUIT_SYSTEM);
}
