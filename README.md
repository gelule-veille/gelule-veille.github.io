# G.E.L.U.L.E.S — site web

Site statique (HTML, CSS, JavaScript), sans serveur ni outil de construction.
Publié avec GitHub Pages depuis la branche `main`, à la racine.

## Contenu

- `index.html` : accueil (numéros, recherche, carte, outils, abonnement)
- `lectures.html` : toutes les lectures dans un tableau triable
- `assets/js/data.js` : **toutes les données** (numéros, lectures, lieux du globe avec longitude et latitude, outils)
- `assets/js/vendor/` et `assets/data/` : bibliothèques d3-geo et topojson, fonds de carte Natural Earth (world-atlas) pour le globe
- `numeros/` : PDF des numéros
- `outils/` : plaquettes et grilles à télécharger (PDF et Word)
- `videos/` : « Le JT de la gélule » (`GELULES-nXX-JT.mp4`, moins de 25 Mo), avec une image d'aperçu dans `assets/img/videos/`
- `assets/img/pages/` : pages des numéros pour le feuilletage (`n<numéro>-<page>.webp`)

## Ajouter un numéro chaque mois

1. Déposer le PDF dans `numeros/` et les images de ses pages dans `assets/img/pages/`.
2. Dans `assets/js/data.js` :
   - ajouter le numéro en tête de `ISSUES` (et passer `isNew` à `false` sur l'ancien), avec `video`, `videoPoster` et `videoDur` si un JT existe ;
   - ajouter ses lectures dans `DATA` (titre, source, date, pays, lien, résumé, thèmes `tags`, lieux `pl`) ;
   - ajouter dans `PLACES` les nouveaux lieux du globe (`lon`, `lat`).
3. Mettre à jour la date du prochain numéro dans `index.html` (« Le n°… arrive le … »).

## À brancher

- Abonnement : le formulaire n'envoie encore rien (service d'envoi à choisir).
- Adresse de contact pour « Proposer un outil ».
- Mentions légales.
