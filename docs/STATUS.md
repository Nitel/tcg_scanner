# État du projet

Dernière mise à jour : 2026-11-28

## Fait
- Setup (PR #1) et aperçu caméra (PR #2) fusionnés dans `main`. Aperçu mesuré sur téléphone : 1080 × 1920, 15 à 30 images lues par seconde.
- Branche `feat/card-detection` : détection par zone de visée et fond calibré (ADR 013), entrées et sorties comptées.
- Vérifié en local : format, lint, 63 tests (images fabriquées), build.

## En cours
Refonte de l'interface (ADR 021), en 4 PR. Maquette validée.
- PR 1 (fondations), PR 2 (état partagé et onglets) et PR 3 (Récap) fusionnées.
- `feat/ui-scan` (185 tests, à pousser et relire) : nouvel écran de scan selon la maquette : numéro en grand, cadre de visée à quatre coins, bandeau d'état coloré avec le total, diagnostic et photos d'essai dans une feuille, **sans aucun défilement**. Portrait, paysage et tablette.
  - [x] sur le téléphone : validé (aucun défilement, aperçu et cadre alignés, états, feuille de diagnostic ; bouton de diagnostic rendu rond)

Limite du comptage (ADR 017) : sans vider le cadre, un doublon à la suite et un dos ne sont pas comptés. Non vérifié : total sur une série d'une trentaine de cartes.

Anomalie ouverte : une fois, une sortie détectée après environ 15 secondes. Pas reproduite sur un peu moins de 40 cartes ; cause inconnue. Si elle revient, relever la valeur « occupation » (au-dessus de 25 % : cadre non vu comme vide ; près de 0 % : erreur de logique).

## Bloqué
Rien.

## Prochaine étape
1. Refonte, dernière partie : écran d'export et finitions (paysage, tablette, accessibilité).
2. Réflexion matérielle, **après la refonte** : voir `docs/materiel.md` (piste : un poste de passage plutôt que scanner la pile).
3. Mode pile (peut-être inutile avec le poste de passage) : nouvelle carte au mouvement, même numéro ou dos compris. Demandera un ADR.

## À vérifier
- Lecture du numéro des cartes françaises : 10 / 15 sur une lecture (chiffre voisin collé, numéro non lu).
- Autres fonds et reflets.
- Seuils de détection (`DEFAULT_PRESENCE_SETTINGS`, niveau de cellule changée).
- Dos de carte : sortira en `unreadable` une fois la lecture du numéro en place.
- Voir les `TODO(à vérifier)` des ADR.
