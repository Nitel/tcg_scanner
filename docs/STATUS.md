# État du projet

Dernière mise à jour : 2026-11-28

## Fait
- Setup (PR #1) et aperçu caméra (PR #2) fusionnés dans `main`. Aperçu mesuré sur téléphone : 1080 × 1920, 15 à 30 images lues par seconde.
- Branche `feat/card-detection` : détection par zone de visée et fond calibré (ADR 013), entrées et sorties comptées.
- Vérifié en local : format, lint, 63 tests (images fabriquées), build.

## En cours
Outillage fusionné (PR #13). `feat/catalog-all-sets` (ADR 019, 142 tests et 7 tests du script) : catalogue de tous les sets, progression par set avec manquantes, à pousser et relire.
- [x] génération réelle : 2 969 cartes, 62 sets, aucun cas inexpliqué, liste française de l'OP-18 identique
- [x] les 46 numéros du jeu d'essai (OP18, EB05) sont dans le catalogue
- [x] sur le téléphone (vérifié sur l'écran et les fichiers) : set, rareté et couleur des EB05 ; progression EB05 5 / 61 et OP18 6 / 119 ; manquantes dépliables (56 et 113) ; CSV et JSON avec `other_set` renseigné, `progress` et total de 13 cartes
- [ ] un nouveau set qui apparaît dans la progression après un scan réel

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
