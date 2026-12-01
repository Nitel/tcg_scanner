# État du projet

Dernière mise à jour : 2026-11-28

## Fait
- Setup (PR #1) et aperçu caméra (PR #2) fusionnés dans `main`. Aperçu mesuré sur téléphone : 1080 × 1920, 15 à 30 images lues par seconde.
- Branche `feat/card-detection` : détection par zone de visée et fond calibré (ADR 013), entrées et sorties comptées.
- Vérifié en local : format, lint, 63 tests (images fabriquées), build.

## En cours
Lecture en direct fusionnée (PR #7). PR 2, `feat/card-counting` (ADR 017, 93 tests) : à pousser et relire.

Validé sur le téléphone :
- cadre vidé entre deux cartes : dos compté en illisible, deux cartes identiques comptées 2 ;
- cartes glissées ou en pile avec des numéros différents : comptées ;
- remise à zéro avec confirmation.

Limite constatée, conforme à l'ADR 017 : sans vider le cadre, un doublon à la suite et un dos ne sont pas comptés (voir mode pile).

Non vérifié : total et quantités sur une série d'une trentaine de cartes.

Anomalie ouverte : une fois, une sortie détectée après environ 15 secondes. Pas reproduite sur un peu moins de 40 cartes ; cause inconnue. Si elle revient, relever la valeur « occupation » (au-dessus de 25 % : cadre non vu comme vide ; près de 0 % : erreur de logique).

## Bloqué
Rien.

## Prochaine étape
1. Sauvegarde du total dans IndexedDB (`SessionStoragePort`) : aujourd'hui fermer l'app l'efface.
2. Catalogue OP18 (script, ADR 004), puis tri et export CSV/JSON (ADR 007, 015).
3. Mode pile : les cartes sont empilées sous la caméra, on retire celle du dessus pour lire la suivante. La zone ne se vide qu'à la fin. Piste : nouvelle carte au changement de numéro (ADR 017) ; pour deux cartes identiques à la suite, repérer le mouvement du retrait (immobile, mouvement, immobile). Demandera un ADR.

## À vérifier
- Autres fonds et reflets.
- Seuils de détection (`DEFAULT_PRESENCE_SETTINGS`, niveau de cellule changée).
- Dos de carte : sortira en `unreadable` une fois la lecture du numéro en place.
- Voir les `TODO(à vérifier)` des ADR.
