# État du projet

Dernière mise à jour : 2026-11-28

## Fait
- Setup (PR #1) et aperçu caméra (PR #2) fusionnés dans `main`. Aperçu mesuré sur téléphone : 1080 × 1920, 15 à 30 images lues par seconde.
- Branche `feat/card-detection` : détection par zone de visée et fond calibré (ADR 013), entrées et sorties comptées.
- Vérifié en local : format, lint, 63 tests (images fabriquées), build.

## En cours
Catalogue fusionné (PR #10). `feat/language` (ADR 018, 129 tests), à pousser et relire : langue EN/FR déduite du texte, quantités séparées par langue, correction des confusions de caractères dans les numéros (`EBO5`).
- [x] sur 46 photos réelles : aucune langue fausse, 3 inconnues sur une lecture ; aucun numéro faux
- [x] en direct, essais concluants : cartes EN et FR, langue affichée, liste séparée par langue
- [ ] cartes françaises d'OP18, plus de cartes françaises variées : non essayées

Limite du comptage (ADR 017) : sans vider le cadre, un doublon à la suite et un dos ne sont pas comptés. Non vérifié : total sur une série d'une trentaine de cartes.

Anomalie ouverte : une fois, une sortie détectée après environ 15 secondes. Pas reproduite sur un peu moins de 40 cartes ; cause inconnue. Si elle revient, relever la valeur « occupation » (au-dessus de 25 % : cadre non vu comme vide ; près de 0 % : erreur de logique).

## Bloqué
Rien.

## Prochaine étape
1. Export CSV/JSON (ADR 007, 015, 018), avec une colonne `language`. Ordre des couleurs : rouge, vert, bleu, violet, noir, jaune, puis multicolores.
2. Mode pile : nouvelle carte au mouvement (immobile, mouvement, immobile), même numéro ou dos compris. Demandera un ADR.

## À vérifier
- Lecture du numéro des cartes françaises : 10 / 15 sur une lecture (chiffre voisin collé, numéro non lu).
- Autres fonds et reflets.
- Seuils de détection (`DEFAULT_PRESENCE_SETTINGS`, niveau de cellule changée).
- Dos de carte : sortira en `unreadable` une fois la lecture du numéro en place.
- Voir les `TODO(à vérifier)` des ADR.
