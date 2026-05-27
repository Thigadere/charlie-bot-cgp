# Charlie CGP

Application desktop pour CGP — génère des propositions d'investissement conformes MIF2/DDA, 100% en local.

## Stack
- Electron 33 + Vite + React 18
- Ollama embarqué comme sidecar binary
- Modèle : Mistral 7B (téléchargé au 1er lancement, ~4 Go)

## Dev

```bash
npm install
npm run dev
```

L'app cherche Ollama dans cet ordre :
1. Binaire bundlé : `resources/ollama-bin/{darwin-arm64|darwin-x64|win32-x64}/ollama[.exe]`
2. Installation système : `/usr/local/bin/ollama`, `/opt/homebrew/bin/ollama`, `/Applications/Ollama.app/...`, `C:\Program Files\Ollama\ollama.exe`

En dev tu peux donc juste avoir Ollama installé classiquement.

## Build (production)

**Pré-requis : ajouter les binaires Ollama dans `resources/ollama-bin/`**

Téléchargez les releases officielles ici : https://github.com/ollama/ollama/releases

Structure attendue :
```
resources/ollama-bin/
├── darwin-arm64/ollama       # Mac M1/M2/M3
├── darwin-x64/ollama          # Mac Intel
└── win32-x64/ollama.exe       # Windows 64 bits
```

Puis :
```bash
npm run build:mac    # → dist-app/Charlie CGP-0.1.0.dmg
npm run build:win    # → dist-app/Charlie CGP Setup 0.1.0.exe
```

## Lead capture

Définir `CHARLIE_LEADS_WEBHOOK` (URL POST JSON) pour recevoir les leads.
Sans webhook, les leads sont juste loggés en console (dev).

```bash
CHARLIE_LEADS_WEBHOOK=https://api.charlie.fr/leads npm run dev
```

Pour le binaire de prod, configure la variable via le `Info.plist` (Mac) ou un wrapper.

## Structure

```
charlie-bot-cgp/
├── electron/
│   ├── main.js         # Process principal, lance Ollama, IPC
│   ├── ollama.js       # Sidecar Ollama (streaming + JSON mode)
│   ├── pdf.js          # Extraction texte via pdfjs-dist
│   ├── extract.js      # Prompts Mistral pour extraction client/produit
│   ├── storage.js      # CRUD bibliothèque produits (JSON)
│   └── preload.cjs     # Bridge IPC sécurisé
├── src/
│   ├── App.jsx         # Router (email → setup → form ↔ library)
│   ├── screens/
│   │   ├── EmailCapture.jsx
│   │   ├── Setup.jsx       # Téléchargement Mistral
│   │   ├── Form.jsx        # Formulaire principal
│   │   └── Library.jsx     # Bibliothèque produits
│   └── components/
│       ├── ImportClient.jsx     # Modal import note/PDF client
│       ├── ImportProduct.jsx    # Modal import/édition produit
│       └── ProductPicker.jsx    # Menu "Ajouter un produit" (3 modes)
└── resources/
    └── ollama-bin/     # Binaires Ollama par plateforme
```

## Stockage utilisateur

Tout est stocké dans `~/Documents/Charlie/` :
- `produits.json` — bibliothèque produits du CGP

Le CGP peut ouvrir le dossier directement depuis l'écran bibliothèque (bouton "📁 Ouvrir le dossier") pour backup ou édition manuelle.

## Roadmap

- [x] v1.0 : MVP génération texte
- [x] v1.1 : Import client (note/PDF), bibliothèque produits, import DICI
- [x] v1.2 : Export natif .pptx (pptxgenjs), .docx (docx), .pdf (Electron printToPDF) ← actuel
- [ ] v2 : Historique des propositions par client (SQLite local)
- [ ] v3 : Templates personnalisables par cabinet (couleurs, logo upload, polices)
- [ ] v4 : Signature électronique intégrée
- [ ] v5 : Connexion CRM (Harvest, O2S, Manymore)
