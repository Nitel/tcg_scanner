# État du projet

Dernière mise à jour : 2026-11-28

## Fait
- Setup (PR #1) et aperçu caméra (PR #2) fusionnés dans `main`. Aperçu mesuré sur téléphone : 1080 × 1920, 15 à 30 images lues par seconde.
- Branche `feat/card-detection` : détection par zone de visée et fond calibré (ADR 013), entrées et sorties comptées.
- Vérifié en local : format, lint, 63 tests (images fabriquées), build.

## En cours
Sauvegarde du total fusionnée (PR #9). `feat/catalog` : script de catalogue (5 tests) et affichage rareté/couleur (113 tests), à pousser et relire.
- [x] 125 numéros générés ; les 32 numéros du jeu d'essai sont trouvés ; catalogue et pages ignorés par git
- [x] sur le téléphone : affichage vérifié avec de vraies cartes, concluant

Limite du comptage (ADR 017) : sans vider le cadre, un doublon à la suite et un dos ne sont pas comptés. Non vérifié : total sur une série d'une trentaine de cartes.

Anomalie ouverte : une fois, une sortie détectée après environ 15 secondes. Pas reproduite sur un peu moins de 40 cartes ; cause inconnue. Si elle revient, relever la valeur « occupation » (au-dessus de 25 % : cadre non vu comme vide ; près de 0 % : erreur de logique).

## Bloqué
Rien.

## Prochaine étape
1. Langue EN/FR : attend environ 15 photos de cartes françaises avec `truth.txt`. Quantités séparées par langue ; demandera un ADR qui amende les 002 et 007.
2. Export CSV/JSON (ADR 007, 015), avec une colonne `language`. Ordre des couleurs : rouge, vert, bleu, violet, noir, jaune, puis multicolores.
3. Mode pile : nouvelle carte au mouvement (immobile, mouvement, immobile), même numéro ou dos compris. Demandera un ADR.

## À vérifier
- Autres fonds et reflets.
- Seuils de détection (`DEFAULT_PRESENCE_SETTINGS`, niveau de cellule changée).
- Dos de carte : sortira en `unreadable` une fois la lecture du numéro en place.
- Voir les `TODO(à vérifier)` des ADR.
