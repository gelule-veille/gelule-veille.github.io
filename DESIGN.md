---
name: G.E.L.U.L.E.S
description: Veille mensuelle sur les usages pirates de la prégabaline, pour les équipes de soin et d'accompagnement
colors:
  ink: "#1f3350"
  ink-2: "#4a5a70"
  ground: "#eef2f6"
  panel: "#ffffff"
  line: "#d3dbe5"
  shelf: "#dfe6ee"
  coral: "#c64e2b"
  coral-dark: "#a63f20"
  link-blue: "#2c5a8a"
  gelule-red: "#B3261E"
  space-navy: "#1d2340"
  gelule-cream: "#faf6ef"
typography:
  display:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "54px"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "28px"
    fontWeight: 800
    lineHeight: 1.2
  lead:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 400
    lineHeight: 1.55
  body:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Manrope, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 700
    letterSpacing: "0.04em"
rounded:
  cover: "6px"
  sm: "8px"
  md: "10px"
  input: "12px"
  popup: "14px"
  panel: "16px"
  shelf: "20px"
  pill: "999px"
spacing:
  gutter: "24px"
  section: "56px"
  container: "1160px"
components:
  button-download:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.panel}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
    height: "44px"
  button-download-hover:
    backgroundColor: "{colors.coral-dark}"
  button-download-archive:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  button-secondary:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 14px"
  chip:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "10px 12px 10px 16px"
    height: "46px"
  chip-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.panel}"
  search-field:
    backgroundColor: "{colors.ground}"
    textColor: "{colors.ink}"
    rounded: "{rounded.input}"
    height: "44px"
---

# Design System: G.E.L.U.L.E.S

## Overview

**Creative North Star : « L'étagère de la gélule »**

Un rayonnage clair et calme où l'on vient chercher le numéro du mois, tenu par une mascotte qui ne prend pas les choses de haut. Le fond est un gris bleuté très léger, l'encre est un bleu nuit, et une seule couleur chaude, le corail, désigne ce qu'il faut faire (télécharger, s'abonner). La fantaisie est réservée à la gélule rouge et à l'espace sombre du globe ; le reste de la page reste sobre, parce que les sujets (décès, prison, exil) le sont.

Le site sert d'abord à trouver et télécharger : il est en mode « lire et opérer », pas en mode vitrine. Les vraies couvertures des numéros, sur une étagère, sont l'image principale ; la seule illustration est la gélule du haut de page.

**Key Characteristics:**
- Un seul accent chaud (corail), réservé aux actions principales.
- Les vrais objets (couvertures, pages, extraits) plutôt que des icônes ou des illustrations génériques.
- La gélule rouge comme signature, jamais comme décor répété.
- Un vocabulaire assumé : « usage pirate », « vente ».

## Colors

Une base froide et neutre, une encre bleu nuit, un seul accent chaud.

### Primary
- **Corail action** (#c64e2b) : boutons Télécharger du numéro courant, S'abonner, pastilles des lieux. Blanc dessus = 4,6:1, ne pas l'éclaircir.
- **Corail brique** (#a63f20) : survol du corail, sur-titres de rubrique (« ÉTUDES »), groupes de points sur le globe.

### Neutral
- **Encre** (#1f3350) : texte, boutons secondaires actifs, chip sélectionné, rail de l'étagère.
- **Encre douce** (#4a5a70) : texte secondaire, métadonnées, placeholders (6,2:1 sur le fond).
- **Fond** (#eef2f6), **Panneau** (#ffffff), **Étagère** (#dfe6ee), **Filet** (#d3dbe5).
- **Bleu lien** (#2c5a8a) : liens dans le texte, « Notre résumé ».

### Signature
- **Rouge gélule** (#B3261E), **Crème gélule** (#faf6ef), **Nuit spatiale** (#1d2340) : uniquement la mascotte, la fusée et l'espace du globe.

### Named Rules
**La règle du seul corail.** Une zone n'a qu'une action corail. Les anciens numéros ont un bouton en contour encre ; seul le numéro du mois est en corail.

## Typography

**Police unique :** Manrope (auto-hébergée), repli system-ui. Ronde et lisible, elle tient les titres en 800 et le texte en 400–600.

### Hierarchy
- **Display** (800, 54 px, 1,05, -0,02em, 18ch max) : un seul titre par page.
- **Headline** (800, 28 px) : titres de section.
- **Lead** (400, 19 px, 1,55, 40em max) : phrase d'introduction.
- **Body** (400, 17 px, 1,5, 46–68ch max) : textes et résumés (15 px dans les fiches).
- **Label** (700, 12 px, capitales, 0,04em) : rubrique d'une lecture, en corail brique.

Titres en `text-wrap: balance`, paragraphes en `text-wrap: pretty`. Chiffres tabulaires pour les compteurs (« 1/4 »).

## Layout

Mise en beauté (26/12) : `box-sizing:border-box` partout (boutons 44 px réels). Logo = gélule en image + nom en texte Manrope 800. Haut de page : `gelule-hero.svg` (style carnet des vidéos) à droite dès 1061 px, masquée en dessous. JT : texte à gauche, vidéos à droite. Recherche et lien vers le tableau sur une ligne. Filtres sur une seule ligne dès 1280 px.

Rythme des surfaces (23/12) : fond gris-bleu par défaut ; le JT sur une bande blanche pleine largeur ; le globe dans une bande d'espace pleine largeur (dégradé radial #24305a → #10152b, textes clairs #c9d3e3, puces de lieux translucides). Titres de section 28–36 px (clamp), tracking -0,015em. En-tête : logo réduit à la gélule et au nom (`logo-header.svg`), sans micro-texte. Vidéos : affiche nette et bouton de lecture corail de 72 px, contrôles seulement une fois lancée.

Conteneur de 1160 px, gouttières de 24 px (16 px sur mobile), 56 px entre sections. Points de rupture : 720 px (mobile : chips en défilement horizontal, fiche de lieu en feuille basse, cartes outils sur une colonne), 900 px (barre de sections fixe), 1000 px (outils et vidéos sur deux colonnes). Ordre de la page : numéros, JT, lectures, globe, outils, abonnement.

## Elevation & Depth

Plat avec des ombres portées douces, décalées vers le bas ; aucun halo coloré centré.

**Shadow Vocabulary**
- Couverture : `0 14px 26px -14px rgba(31,51,80,.55)`, au survol `0 40px 60px -24px rgba(31,51,80,.6)`.
- Menu de recherche : `0 18px 40px -16px rgba(31,51,80,.35)`.
- Fiche du globe : `0 24px 48px -18px rgba(20,32,52,.55)`.
- Liseuse : `0 40px 80px -30px rgba(0,0,0,.5)`.

## Shapes

Arrondis moyens et constants : 6 px pour les couvertures et pages, 8–10 px pour boutons et chips, 12 px pour les champs, 14 px pour la fiche du globe, 16 px pour les panneaux, 20 px pour l'étagère. Le globe est un disque. Bordures de 1 px (filet) ou 1,5 px (contrôles).

**Exception assumée :** l'étagère (`#shelf`) garde un rail encre de 8 px en bas. C'est la planche du rayonnage, pas un accent de carte : le détecteur Impeccable le signale (`border-accent-on-rounded`), on le garde.

## Components

**Bouton Télécharger** : corail, texte blanc 700, 44 px de haut minimum, icône flèche ; survol corail brique ; après clic, coche « Téléchargé ». Version archive : fond blanc, contour encre 1,5 px.

**Bouton secondaire (Feuilleter, S'abonner dans l'en-tête)** : fond blanc, contour filet, survol contour encre.

**Chip (filtres)** : blanc, filet 1 px, compteur en pastille ; sélectionné = fond encre, texte blanc, `aria-pressed`. À 0 résultat : opacité 0,5 et `aria-disabled`. Les lieux montrent les 8 plus cités, le reste derrière « Tous les lieux (n) » sur ordinateur.

**Champ de recherche** : fond « Fond », bordure filet 1,5 px, 44 px ; au focus, bordure encre et anneau bleu léger.

**Ligne de lecture** : titre lien vers la source (icône sortie), métadonnées « source · n°X · 13 nov. 2026 », et « Notre résumé » dépliable avec « Lire dans le n°X, p. Y ».

**Étagère (composant signature)** : trois couvertures réelles, badge « Nouveau » corail sur le dernier, zoom 1,2 au survol depuis le bas, voisines à 0,82 d'opacité.

**Fiche de lieu (globe)** : en-tête collant (lieu, « 1/4 », précédent, suivant, fermer), vignette d'extrait cliquable vers la page du numéro, résumé, Télécharger + Voir la source. Sur mobile : feuille basse de 55vh, fermée quand le globe sort de l'écran.

**Moments de la gélule (delight)** : la gélule n'apparaît qu'aux fins de parcours. Dernière page d'un numéro : sous la navigation, une carte avec la gélule et une seule action (« Le n°4 arrive le 16 janvier · Le recevoir par mail », ou feuilleter le numéro suivant) ; la phrase « Vous avez tout lu, comme elle » vit dans le PDF lui-même. Abonnement : la gélule décolle avec une petite flamme (#f4a340 / #ffe08a, même dessin que la fusée, keyframes `liftflame` distinctes de `flame`) puis se pose sur la coche. Pastilles honnêtes, gardées sur l'appareil : « Lu » sarcelle (#e3f0ee, texte #1f5f5b) seulement quand toutes les pages ont été vues dans la liseuse ; sinon « Téléchargé » gris-bleu (#e8edf3). Dans les résultats, « Copier la référence » donne une citation propre (titre, source, date, lien) et confirme « Copiée, prête pour votre compte rendu ». Recherche vide : 4 relances en un geste.

**Moments overdrive** : (1) la couverture cliquée sur l'étagère se transforme en liseuse et y revient à la fermeture (View Transitions, 0,55 s ; ouverture simple sur les navigateurs sans support ou avec animations réduites). (2) Au premier téléchargement de chaque numéro, la fusée SAROUKH traverse l'écran, lâche la couverture sur le bouton, qui reste en état « envoi » (encre) jusqu'à l'atterrissage puis passe à « Téléchargé », et repart (2,1 s, une seule fois par numéro et par appareil, jamais avec animations réduites, n'empêche pas le téléchargement).

**Suites de la critique (01/01)** : sur téléphone, « Lire sur téléphone » (version une colonne, nouvel onglet) est l'action corail quand le numéro a un `pdfPhone`, l'A4 devient un lien secondaire (`.for-tel` / `.for-ordi`). Fiche de lieu : titre et résumé d'abord, extrait ensuite, légende sous l'image ; sur téléphone le globe remonte en haut de l'écran et le lieu se centre au-dessus de la feuille. Affiches du JT : écran titre de la vidéo (`jt-nXX-titre.webp`), bouton à 64 % de hauteur, sujets dans `videoSujet`. La recherche inclut le nom des thèmes. Étagère : boutons empilés de 721 à 1100 px.

**Globe (01/01)** : la sphère est dessinée par la carte graphique pendant le mouvement (canvas `#globegl`, WebGL2), puis redessinée nette en 2D à l'arrêt (`#globe`). Sans carte graphique, ou si l'appareil peine, la rotation automatique s'arrête et le globe reste manipulable. Ordre des couches : étoiles, astronaute, fusée, globe, points ; la fusée SAROUKH passe donc derrière la Terre. Remplace les 15 images/s du point (5) ci-dessous. Le texte de la fiche est toujours à l'encre (`#carte .mpop`), jamais hérité du clair de la bande.

**Overdrive (21/12)** : (3) une recherche qui nomme un lieu (« Tunisie ») propose une puce nuit spatiale « Voir Tunisie sur le globe » qui fait défiler, tourner le globe et ouvrir la fiche. (4) Sur ordinateur, la première fois qu'on voit l'étagère, les couvertures arrivent en éventail autour du n°3 puis se posent (1,1 s, une fois, jamais avec animations réduites). (5) Globe allégé : dégradés mis en cache, étoiles à 5 images/s ; si un dessin dépasse 14 ms en moyenne, mode léger automatique (15 images/s en rotation libre, frontières et graticule dessinés seulement à l'arrêt, densité réduite).

**Focus** : contour corail 3 px décalé de 2 px sur tous les éléments interactifs, vidéos comprises.

## Do's and Don'ts

### Do:
- **Do** réserver #c64e2b aux actions principales et au numéro courant.
- **Do** montrer les vrais objets : couvertures, pages, extraits.
- **Do** écrire « usage pirate » et « vente ».
- **Do** garder des cibles d'au moins 44 px (32 px de zone pour les points du globe).
- **Do** donner les dates en toutes lettres : « 13 nov. 2026 », « nov. 2026 ».
- **Do** suspendre fusée et astronaute dès qu'une fiche de lieu est ouverte, et respecter `prefers-reduced-motion` et le bouton pause.

### Don't:
- **Don't** mettre plusieurs boutons corail côte à côte.
- **Don't** ajouter des halos colorés, du texte en dégradé ou du verre dépoli décoratif.
- **Don't** utiliser des emoji ou des glyphes à la place des icônes SVG.
- **Don't** écrire « mésusage », « détournement », « abus » ou « trafic » (hors titres originaux).
- **Don't** éclaircir le corail : il est à la limite du contraste AA avec du blanc.
