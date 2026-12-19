# Loub Vision — Carte de visite digitale NFC (Popcard)

Carte de visite NFC premium de **Loub Vision** (Loubna Saidi, opticienne optométriste, franchisé Vision Unik France, Témara), construite sur le template Popcard (même base que MEDICAB DENTAL et Maître Larbi Lotfi).
Site statique d'une seule page (React · TypeScript · Vite · Tailwind CSS 4 · Three.js / React Three Fiber · Framer Motion), sans backend, prêt pour Vercel.

| | |
|---|---|
| Identité | Logo de la carte (« Loub Vision », o en forme d'œil) · graphite & orange : la bande orange de la carte imprimée, écaille de tortue, cuivre rosé. Logotype en Open Sans gras italique, titres en Cormorant Garamond, interface en Manrope / Inter |
| Pièce 3D | Lunettes procédurales (0 octet de modèle) : face en acétate écaille (texture générée), branches en métal cuivré, verres bombés avec traitement anti-reflet irisé. **Toucher → les branches se replient** puis se rouvrent |
| Spécial opticien | Cadran d'axe TABO (0–180°) derrière les lunettes ; section « Mise au point » : un tableau d'acuité flou que l'on rend net en glissant un verre |
| Contact | Mobile + fixe, WhatsApp, e-mail, itinéraire, fiche Google. **Pas de réseaux sociaux** (ni Facebook ni Snapchat) |

---

## 1. Développement

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # vérification des types + build de production dans dist/
npm run preview      # sert dist/ en local (test sur téléphone via l'IP du réseau local)
```

Node ≥ 22.6 requis.

### Structure

```
src/
  config/
    business.ts        ← TOUTES les données client (seul fichier à modifier)
    types.ts           ← schéma de configuration (documenté)
  components/
    PremiumHero.tsx            hero : logo, scène 3D, « Loub Vision / OPTIQUE · TÉMARA », actions
    HeroVisual.tsx             poster + scène WebGL chargée à la demande, cadran TABO, repli, pause hors écran
    three/GlassesScene.tsx     lunettes procédurales : écaille, métal cuivré, verres traités, branches pliables
    InteractiveBusinessCard.tsx  carte CSS 3D : recto graphite + bande orange, verso blanc (QR)
    ContactActions.tsx         initiales/portrait + « Enregistrer le contact » + Appeler / WhatsApp / E-mail / Itinéraire
    AboutSection.tsx           texte + chiffres clés + poster 3D (ou portrait si fourni)
    FocusSection.tsx           « Mise au point » : tableau d'acuité flou rendu net par un verre déplaçable
    BentoServices.tsx · CategoryVisual.tsx   5 services, illustrations originales (tableau, montures, optique, solaires, lentilles)
    QuoteCTA.tsx               « Prendre rendez-vous » (WhatsApp pré-rempli)
    LocationSection.tsx        adresse + itinéraire (masquée tant qu'aucune adresse n'est saisie)
    SharePanel.tsx · ShareModal.tsx · StickyContact.tsx · Footer.tsx
  lib/vcard.ts                 générateur vCard 3.0 (photo incluse au build)
  lib/cardPdf.ts               carte PDF 85,6 × 54 mm (recto), liens cliquables
scripts/render-assets.mjs      régénère poster 3D / image de partage / icône
```

---

## 2. Données validées par le client

Tout vient de la carte imprimée et a été confirmé par Loub Vision : nom, fonction, mobile/WhatsApp 0702 021 979, fixe 0526 111 979, loubvision@gmail.com, adresse (N°157, Sect 3 Lot. Oulad Mtaa, Témara), « Franchisé VISION UNIK France », services (examen de vue, montures, verres, solaires, lentilles).

- **Lien Google** : `https://share.google/a4lzZVbvfF1qtYvOZ` → bouton « Voir la fiche Google » et lien dans la fiche contact.
- **Logo** : celui de la carte, redessiné en vectoriel (la photo de la carte est trop floue pour être utilisée telle quelle) : « Loub Vision » en gras italique (Open Sans), le premier « o » remplacé par l'œil orange (`src/components/ui/Wordmark.tsx`, `BrandMark.tsx`). L'œil seul sert d'emblème (favicon, filigranes, `public/brand/logo-eye.svg`).
- **Logo de la franchise** : fourni par le client, redessiné en vectoriel (`src/components/ui/VisionUnikLogo.tsx`) : VISION, l'œil, UNIK, les deux arcs, « Opticien visagiste ». La ligne « Palais d'Or Optical » de l'image fournie (un autre franchisé) n'est **pas** reprise. Affiché dans le hero, sur la carte (écran et PDF), dans « À propos » et le pied de page ; activé par la clé `franchise` de `business.ts`.
- **Photo** : aucune photo fournie, les initiales « LS » sont affichées. Pour en ajouter une : portrait carré (WebP + JPEG) dans `public/images/`, puis `profile.photo` / `profile.photoJpeg`.

---

## 3. Personnalisation (white-label)

Tout ce qui est propre au client est dans **`src/config/business.ts`**. Les composants ne contiennent aucune donnée client en dur.

| Clé | Rôle |
|---|---|
| `company` | Nom, activité, slogan, ligne au-dessus du titre (`eyebrow`) |
| `logo` | Fichiers `src` / `srcOnDark` optionnels. Sinon, logo typographique (sceau + wordmark Cormorant) |
| `profile` | Civilité (`Maître`), prénom, nom, fonction, `photo` (avatar) et `photoJpeg` (photo de la vCard) |
| `contact` | Téléphone (E.164 + affichage), WhatsApp, et en option e-mail, site, adresse |
| `theme` | Palette (midnight, navy, accent or, accentLight champagne, pearl ivoire, royal bronze, ink) appliquée partout, y compris à l'éclairage 3D |
| `hero` | Objet 3D (`'glasses'` ou `'none'`), poster, couleur du métal (branches, charnières) |
| `focus` | Section « Mise au point » : lignes du tableau d'acuité, textes (supprimer la clé pour masquer la section) |
| `about` | Titre, texte, chiffres clés **vérifiés**, photo portrait 4:5 |
| `categories` | Axes d'accompagnement : titre, description, illustration intégrée ou photo sous licence, message WhatsApp |
| `quote` | Section rendez-vous et message WhatsApp pré-rempli |
| `share` | `canonicalUrl` (optionnel), titre/texte de partage |
| `social` | Liens sociaux (vide pour Loub Vision, à la demande du client) |
| `seo` | Titre et description de la page |
| `popcard` | Mention « Powered by Popcard » |

**Contraste :** l'or (`accent`) est décoratif. Sur fond clair, le texte doré utilise `royal` (bronze, contraste AA).

### Régénérer les images (couleurs, logo, 3D, photo)

```bash
npm run dev                 # terminal 1
npm run render:assets       # terminal 2 (utilise Chrome installé)
```

Produit `public/brand/glasses-poster.webp` (+ 640 px), `og-image.jpg` (aperçu de lien WhatsApp avec les lunettes 3D) et `apple-touch-icon.png`.
Mettre aussi à jour `public/favicon.svg` si l'emblème change.

---

## 4. Déploiement sur Vercel

1. Pousser le projet sur un dépôt Git (GitHub/GitLab/Bitbucket).
2. vercel.com : **Add New → Project → Import**. Vite est détecté ; `vercel.json` définit déjà le build, le dossier de sortie, le cache et le type `text/vcard` de `/contact.vcf`.
3. Déployer. Optionnel : **Settings → Domains** pour un domaine personnalisé, puis renseigner `share.canonicalUrl`.

En ligne de commande : `npm i -g vercel && vercel --prod`.

La vCard est générée au build depuis `business.ts` (`dist/contact.vcf`), avec la photo si `profile.photoJpeg` est renseigné : elle correspond toujours à la configuration.

---

## 5. Programmer la carte NFC

1. Cartes NTAG213/215/216 (compatibles iPhone et Android).
2. Application **NFC Tools** (iOS / Android).
3. **Écrire → Ajouter un enregistrement → URL/URI** → saisir l'**URL de production finale** (`https://…`).
4. Écrire, puis tester sur iPhone (lecture automatique dès l'iPhone XS, écran déverrouillé) et sur Android (NFC activé).
5. Optionnel : **verrouiller** la puce (irréversible), seulement après validation de l'URL finale.

Astuce : encoder une URL que vous maîtrisez dans la durée (domaine propre ou redirection) pour pouvoir changer la destination sans reprogrammer les cartes.

Le QR code du site (verso de la carte et « Partager ») pointe vers la même URL, pour les téléphones sans NFC.

---

## 6. Choix techniques

- **Lunettes 3D procédurales** : cercles extrudés (forme « panto » en super-ellipse, biseau), pont en arche, tenons, charnières et rivets métalliques, branches balayées le long d'une courbe avec embouts en acétate. L'écaille est peinte une fois sur un canvas avec un générateur pseudo-aléatoire à graine fixe (motif identique à chaque visite). Verres bombés (grille polaire) avec iridescence (traitement anti-reflet) et reflets lumineux. Environnement studio cuit une fois en PMREM (aucun HDR téléchargé).
- **Interaction** : les lunettes tournent lentement et suivent le pointeur ; un toucher replie les branches (la droite recule sur sa charnière pour se poser sur la gauche), puis elles se rouvrent.
- **Performance mobile** : le poster (rendu de la même scène) s'affiche instantanément ; WebGL se charge à la première interaction ou après 5 s, puis apparaît en fondu. DPR plafonné à 1,75 sur mobile, abaissé si les FPS chutent ; rendu en pause hors écran.
- **Mise au point** : pur CSS (deux copies du tableau, l'une floutée, l'autre nette masquée par un `radial-gradient`) ; aucune image. Le verre dérive seul tant qu'on n'y touche pas ; sur mobile, on le déplace en le glissant (la page défile normalement ailleurs).
- **Repli** : sans WebGL, le poster reste (avec un flottement CSS). Les actions de contact ne dépendent jamais des animations.
- **Accessibilité** : `prefers-reduced-motion` respecté, carte utilisable au clavier, toasts `aria-live`, modale de partage avec gestion du focus et Échap.
- **vCard** : version 3.0 avec mobile, fixe, e-mail, adresse et lien Google. Sur iOS, `/contact.vcf` ouvre la fiche native « Ajouter le contact » ; ailleurs, le fichier est téléchargé.

### Route de développement

`/?render=poster` (serveur de dev uniquement, exclue du build) affiche les lunettes seules sur fond transparent pour `render:assets`.
