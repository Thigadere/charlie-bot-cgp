# Charlie CGP — Guide d'installation

## Ce que vous allez installer

Charlie est un outil gratuit qui génère vos propositions d'investissement conformes MIF2/DDA, **directement sur votre ordinateur**. Aucune donnée client ne sort jamais. Aucun abonnement. Aucun cloud.

**Durée d'installation : 5 minutes + 10 minutes de téléchargement initial.**

---

## Ce dont vous avez besoin

| Élément | Exigence |
|---|---|
| RAM | 8 Go minimum (16 Go recommandé) |
| Espace disque | 8 Go libres |
| Internet | Uniquement la première fois |
| Mac | macOS 12 Monterey ou plus récent |
| Windows | Windows 10 ou 11 |

---

## Installation (3 étapes)

### 1. Télécharger Charlie

Rendez-vous sur **https://charlie.fr/cgp** et téléchargez :
- **Mac** : `Charlie-CGP.dmg`
- **Windows** : `Charlie-CGP-Setup.exe`

### 2. Installer

- **Mac** : double-cliquez sur le `.dmg`, glissez l'icône Charlie dans le dossier Applications. Lancez depuis Applications.
- **Windows** : double-cliquez sur le `.exe`. L'installation se fait en un clic. Charlie se lance automatiquement.

> Au premier lancement sur Mac, macOS peut afficher "Charlie ne peut pas être ouvert car le développeur ne peut pas être vérifié". Faites un clic droit sur l'icône → "Ouvrir" → "Ouvrir" dans la pop-up.

### 3. Premier lancement

1. Entrez votre nom et email professionnel (une seule fois)
2. Attendez le téléchargement du moteur IA (~4 Go, 5-15 minutes selon votre connexion). **Laissez la fenêtre ouverte.**
3. C'est prêt. Le formulaire s'affiche.

Aux lancements suivants : Charlie s'ouvre directement sur le formulaire en quelques secondes.

---

## Utilisation

### Méthode rapide (recommandée)

1. **Importer la fiche client** — bouton en haut du formulaire. Collez une note de RDV ou importez un PDF de bilan patrimonial. Charlie remplit automatiquement les sections client et patrimoine.
2. **Ajouter les produits** depuis votre bibliothèque (ou importez un DICI).
3. **Cliquer sur "Générer"** — Charlie rédige en 1 à 3 minutes.

### Construire sa bibliothèque produits

Bouton "📚 Bibliothèque" en haut à droite. Pour chaque produit que vous utilisez régulièrement :
- **Importer un DICI PDF** → Charlie extrait nom, risque, perfs, frais, horizon, description
- **Coller un texte** (description copiée depuis Quantalys, Morningstar, fiche fonds…)
- **Saisie manuelle**

Une fois votre bibliothèque construite (15-30 produits suffisent), créer une proposition prend 30 secondes.

### Méthode manuelle (sans import)

Vous pouvez aussi remplir le formulaire à la main, comme dans un Word :
1. **Client** — vrai nom, vraie date de naissance, vraies infos
2. **Patrimoine** — chiffres exacts
3. **Produits** — bouton "Ajouter un produit" → "Saisie manuelle"
4. **Cabinet & format** — votre ORIAS, format PowerPoint ou Word

Aucune donnée ne sort de votre ordinateur, vous n'avez pas à anonymiser.

### Récupérer le résultat

Trois boutons sont disponibles en haut du résultat :
- **📊 PowerPoint** — fichier `.pptx` ouvrable dans PowerPoint, Keynote ou Google Slides
- **📝 Word** — fichier `.docx` ouvrable dans Word, Pages ou Google Docs
- **📄 PDF** — fichier `.pdf` universel, prêt à envoyer au client par mail

Chaque export inclut une page de garde personnalisée (nom client, cabinet, date) et un footer avec votre ORIAS sur toutes les pages.

Vous pouvez aussi simplement **copier le texte** pour le coller dans votre propre template.

---

## Contrôle obligatoire avant envoi

- [ ] Performances vérifiées sur DICI officiels
- [ ] Niveau de risque (1-7) correct
- [ ] Frais totaux exacts
- [ ] Mentions MIF2 présentes (profil, adéquation, horizon, frais)
- [ ] Si assurance-vie/PER : mentions DDA présentes
- [ ] Document daté et signé par vous

> Charlie génère. Vous conseillez. La responsabilité reste la vôtre.

---

## Dépannage

**"Le moteur IA n'a pas pu démarrer"** au lancement
→ Redémarrez l'application. Si le problème persiste, écrivez à thomas@charlie.fr.

**La génération est lente (>3 min)**
→ Normal sur une machine 8 Go RAM. Mistral 7B prend du temps. Ne fermez pas la fenêtre.

**Le bot répond en anglais**
→ Ajoutez "Réponds en français" dans le champ "Instructions complémentaires".

**Je veux supprimer Charlie**
→ Mac : glissez l'application dans la corbeille + supprimez `~/.ollama` pour libérer les 4 Go du modèle.
→ Windows : Panneau de configuration > Désinstaller un programme > Charlie CGP. Puis supprimez `C:\Users\[vous]\.ollama`.

---

## Pourquoi c'est RGPD (et pourquoi vous n'avez pas à anonymiser)

Vos données client ne quittent jamais votre ordinateur. Pas de serveur cloud, pas de Cloud Act, pas de DPA à signer.

Juridiquement, le traitement par Charlie est équivalent à taper les données dans Word ou Excel sur votre poste : vous restez le seul responsable du traitement, il n'y a pas de sous-traitant (RGPD art. 28). Vous pouvez donc utiliser les vrais noms et chiffres exacts, comme dans votre CRM cabinet.

**Garanties techniques** :
- Pare-feu intégré qui bloque toute connexion sortante autre que le moteur IA local
- Aucune télémétrie (Ollama et Mistral sont 100% silencieux)
- Aucun crash report envoyé à un éditeur
- Polices système (zéro requête Google Fonts)
- Code auditable

Le seul élément qui sort de votre machine : votre nom + email pro à la création du compte (pour vous tenir informé des évolutions). Vérifiable dans le code source.

---

## Support

📩 thomas@charlie.fr
🌐 https://charlie.fr
