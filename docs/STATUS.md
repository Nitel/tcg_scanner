# État du projet

Dernière mise à jour : 2026-11-28

## Fait
- Setup (PR #1) et aperçu caméra (PR #2) fusionnés dans `main`. Aperçu mesuré sur téléphone : 1080 × 1920, 15 à 30 images lues par seconde.
- Branche `feat/card-detection` : détection par zone de visée et fond calibré (ADR 013), entrées et sorties comptées.
- Vérifié en local : format, lint, 63 tests (images fabriquées), build.

## En cours
Refonte de l'interface (ADR 021), en 4 PR. Maquette validée.
- PR 1 fusionnée (#16).
- `feat/ui-shell` (PR 2, 1re partie, 164 tests) : état partagé (`ScannerStore`), navigation par onglets Scan / Récap / Export, la page actuelle répartie en trois écrans provisoires.
  - [x] sur le téléphone : onglets et navigation vérifiés ; le Récap provisoire déborde sur le côté et supprime une ligne sans confirmation : repris dans la branche suivante

Limite du comptage (ADR 017) : sans vider le cadre, un doublon à la suite et un dos ne sont pas comptés. Non vérifié : total sur une série d'une trentaine de cartes.

Anomalie ouverte : une fois, une sortie détectée après environ 15 secondes. Pas reproduite sur un peu moins de 40 cartes ; cause inconnue. Si elle revient, relever la valeur « occupation » (au-dessus de 25 % : cadre non vu comme vide ; près de 0 % : erreur de logique).

## Bloqué
Rien.

## Prochaine étape
1. Refonte, PR 2 (2e partie) : nouvel écran de scan sans défilement et feuille du bas. PR 3 : Récap. PR 4 : export et finitions.
2. Réflexion matérielle avant le mode pile : comment stocker et maintenir la pile sous la caméra (hauteur du dessus constante, alignement, éclairage fixe), et ce que cela change pour la lecture.
3. Mode pile : nouvelle carte au mouvement (immobile, mouvement, immobile), même numéro ou dos compris. Demandera un ADR qui revoit les ADR 006 et 017.

## À vérifier
- Lecture du numéro des cartes françaises : 10 / 15 sur une lecture (chiffre voisin collé, numéro non lu).
- Autres fonds et reflets.
- Seuils de détection (`DEFAULT_PRESENCE_SETTINGS`, niveau de cellule changée).
- Dos de carte : sortira en `unreadable` une fois la lecture du numéro en place.
- Voir les `TODO(à vérifier)` des ADR.
