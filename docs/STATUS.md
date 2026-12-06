# État du projet

Dernière mise à jour : 2026-11-28

## Fait
- Setup (PR #1) et aperçu caméra (PR #2) fusionnés dans `main`. Aperçu mesuré sur téléphone : 1080 × 1920, 15 à 30 images lues par seconde.
- Branche `feat/card-detection` : détection par zone de visée et fond calibré (ADR 013), entrées et sorties comptées.
- Vérifié en local : format, lint, 63 tests (images fabriquées), build.

## En cours
Catalogue multi-sets (`feat/catalog-all-sets`) : à pousser et relire, vérifié sur téléphone (un nouveau set apparaît bien dans la progression).

`fix/reading-reliability` (ADR 020, 155 tests, empilée sur la branche du catalogue, à pousser après elle) : suite à un faux numéro en faible lumière (`OP14-089` / `OP10-089`), le numéro n'est compté qu'après deux lectures identiques ; journal local ; boutons − / + pour corriger le total.
- [x] mesure sur la vraie carte : 80 lectures du flux, aucun faux numéro (erreur ponctuelle)
- [x] sur le téléphone, en faible lumière : essais concluants (plus de faux numéro constaté, attente acceptable, journal et corrections − / + fonctionnels)

Limite du comptage (ADR 017) : sans vider le cadre, un doublon à la suite et un dos ne sont pas comptés. Non vérifié : total sur une série d'une trentaine de cartes.

Anomalie ouverte : une fois, une sortie détectée après environ 15 secondes. Pas reproduite sur un peu moins de 40 cartes ; cause inconnue. Si elle revient, relever la valeur « occupation » (au-dessus de 25 % : cadre non vu comme vide ; près de 0 % : erreur de logique).

## Bloqué
Rien.

## Prochaine étape
1. Mode pile : les cartes sont empilées sous la caméra, on retire celle du dessus pour lire la suivante. La zone ne se vide qu'à la fin. Piste : nouvelle carte au mouvement (immobile, mouvement, immobile), même numéro ou dos compris. Demandera un ADR qui revoit les ADR 006 et 017.

## À vérifier
- Lecture du numéro des cartes françaises : 10 / 15 sur une lecture (chiffre voisin collé, numéro non lu).
- Autres fonds et reflets.
- Seuils de détection (`DEFAULT_PRESENCE_SETTINGS`, niveau de cellule changée).
- Dos de carte : sortira en `unreadable` une fois la lecture du numéro en place.
- Voir les `TODO(à vérifier)` des ADR.
