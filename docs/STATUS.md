# État du projet

Dernière mise à jour : 2026-11-28

## Fait
- Setup (PR #1) et aperçu caméra (PR #2) fusionnés dans `main`. Aperçu mesuré sur téléphone : 1080 × 1920, 15 à 30 images lues par seconde.
- Branche `feat/card-detection` : détection par zone de visée et fond calibré (ADR 013), entrées et sorties comptées.
- Vérifié en local : format, lint, 63 tests (images fabriquées), build.

## En cours
Refonte de l'interface (ADR 021), en 4 PR. Maquette validée.
- PR 1 fusionnée (#16).
- `feat/ui-shell` (structure, 164 tests) : état partagé et trois onglets, commitée.
- `feat/ui-recap` (172 tests, empilée sur la précédente, à pousser après elle) : Récap refait selon la maquette : lignes groupées par set sans défilement horizontal, sélecteur Cartes / Sets, progression avec manquantes, feuille du bas pour la confirmation, le journal et la remise à zéro. Retirer le dernier exemplaire d'une carte demande confirmation.
  - [x] sur le téléphone : plus de défilement horizontal, confirmation à la suppression d'une ligne, feuille du bas, sets et manquantes : validés

Limite du comptage (ADR 017) : sans vider le cadre, un doublon à la suite et un dos ne sont pas comptés. Non vérifié : total sur une série d'une trentaine de cartes.

Anomalie ouverte : une fois, une sortie détectée après environ 15 secondes. Pas reproduite sur un peu moins de 40 cartes ; cause inconnue. Si elle revient, relever la valeur « occupation » (au-dessus de 25 % : cadre non vu comme vide ; près de 0 % : erreur de logique).

## Bloqué
Rien.

## Prochaine étape
1. Refonte, PR 2 (2e partie) : nouvel écran de scan sans défilement et feuille du bas. PR 3 : Récap. PR 4 : export et finitions.
2. Réflexion matérielle, **après la refonte** : voir `docs/materiel.md` (piste : un poste de passage plutôt que scanner la pile).
3. Mode pile (peut-être inutile avec le poste de passage) : nouvelle carte au mouvement (immobile, mouvement, immobile), même numéro ou dos compris. Demandera un ADR qui revoit les ADR 006 et 017.

## À vérifier
- Lecture du numéro des cartes françaises : 10 / 15 sur une lecture (chiffre voisin collé, numéro non lu).
- Autres fonds et reflets.
- Seuils de détection (`DEFAULT_PRESENCE_SETTINGS`, niveau de cellule changée).
- Dos de carte : sortira en `unreadable` une fois la lecture du numéro en place.
- Voir les `TODO(à vérifier)` des ADR.
