# Folio — Chaque livre a sa place.

Projet vitrine : l'application d'une librairie indépendante de La Marsa (librairie, auteurs, titres et chiffres fictifs). Étagère en 3D, livre 3D à faire tourner et à ouvrir, conseiller de lecture avec constellation en direct, vitrine du mois au glisser-déposer, click & collect et chiffres de la librairie, réunis sur une seule page.

## Ouvrir
Double-cliquez sur `index.html`. Aucun serveur, aucune connexion ni clé API n'est nécessaire : les polices (Fraunces et Manrope, licence SIL OFL) sont intégrées dans `fonts.css`, et les 12 couvertures, l'étagère, la plante et la constellation sont dessinées en SVG et en CSS 3D.

## Fonctions
- **Étagère 3D** : 12 livres en tranches, épaisseur selon le nombre de pages. Touchez une tranche : le livre glisse hors du rayon et pivote pour montrer sa couverture. Filtres par genre (les autres livres reculent dans l'ombre). Les livres épuisés sont signalés.
- **Liseuse 3D** : le livre choisi arrive en tournoyant. Faites-le tourner à la souris ou au doigt, ouvrez-le (la couverture s'ouvre sur la citation et la première page avec le résumé) ou retournez-le pour lire la quatrième de couverture. Note des lecteurs, pages, prix et stock en direct. Un livre épuisé propose « Me prévenir au retour » (réservation comptée dans les indicateurs).
- **Conseiller de lecture** : quatre curseurs (ambiance, rythme, imaginaire, longueur maximale) et quatre envies prêtes (plage, frisson, évasion, histoire du soir). Chaque livre reçoit un score de correspondance ; la constellation SVG place les livres selon l'ambiance et l'imaginaire, votre position brille et se relie à vos trois meilleurs livres. Le classement se réordonne avec animation. Toucher une étoile pose le livre dans la liseuse.
- **Vitrine du mois** : trois présentoirs (Coups de cœur, Polars d'hiver, Coin des petits). Glissez les couvertures du stock (souris, doigt, ou touchez un livre puis un présentoir, ou au clavier). La page défile toute seule pendant le glisser. Refus avec message et secousse : mauvais genre, livre épuisé, déjà en vitrine, présentoir complet. Jauge d'attrait de la vitrine calculée sur le remplissage, les notes et la variété des genres.
- **Click & collect** : panier limité au stock réel, quantités, marque-page offert dès 60 DT avec barre de progression, emballage cadeau, contrôle du nom, du téléphone tunisien à 8 chiffres et du créneau (créneau complet désactivé), code de retrait `FOL-XXXX`. Le stock, les ventes du jour, les meilleures ventes et les indicateurs se mettent à jour.
- **Chiffres** : ventes des 7 derniers jours avec info-bulles (souris, toucher, clavier), répartition par genre en anneau, meilleures ventes, panier moyen, livres en vitrine.
- **Confort** : thème sombre / clair mémorisé, menu mobile, lien d'évitement, modale accessible, animations réduites si le système le demande. Livre choisi, filtres, curseurs, vitrine, panier, formulaire, stock et ventes sont enregistrés dans le navigateur (`localStorage`), avec un bouton pour réinitialiser la démo.

## Structure
```
index.html   structure de la page
style.css    design, thèmes, scènes 3D et responsive
app.js       logique (couvertures SVG, étagère, livre 3D, conseiller, vitrine, panier, graphiques)
fonts.css    polices intégrées en base64
tests/       tests de bout en bout Playwright et résultats
```

## Tests
```
pip install playwright
python -m playwright install chromium
python tests/test_e2e.py
```
16 scénarios lancés en desktop (1440×900) et en mobile (390×844). Résultats : `tests/RESULTATS.md`.

---
Conçu et développé par **Rayen Ayed** — @rayen_ayed_ranos
