# État du projet

Dernière mise à jour : 2026-11-28

## Fait
- Setup (PR #1) et aperçu caméra (PR #2) fusionnés dans `main`. Aperçu mesuré sur téléphone : 1080 × 1920, 15 à 30 images lues par seconde.
- Branche `feat/card-detection` : détection par zone de visée et fond calibré (ADR 013), entrées et sorties comptées.
- Vérifié en local : format, lint, 63 tests (images fabriquées), build.

## En cours
Langue fusionnée (PR #11). `feat/export` (ADR 007 précisé, 137 tests), à pousser et relire : export CSV et JSON par le menu de partage d'Android.
- [x] sur le téléphone : boutons visibles, menu de partage ouvert puis fermé sans erreur ; fichier écrit avec BOM, CRLF, `;`, tri attendu ; somme des quantités = 12 cartes comptées
- [x] fichier partagé puis ouvert dans un tableur : validé
- [x] export JSON : validé

Limite du comptage (ADR 017) : sans vider le cadre, un doublon à la suite et un dos ne sont pas comptés. Non vérifié : total sur une série d'une trentaine de cartes.

Anomalie ouverte : une fois, une sortie détectée après environ 15 secondes. Pas reproduite sur un peu moins de 40 cartes ; cause inconnue. Si elle revient, relever la valeur « occupation » (au-dessus de 25 % : cadre non vu comme vide ; près de 0 % : erreur de logique).

## Bloqué
Rien.

## Prochaine étape
1. Catalogue de tous les sets (script généralisé, ADR amendant 004, 005, 007) : `set_id`, couleur et rareté pour les cartes hors OP18. Pages de produits = surtout réimpressions : partir des sets d'origine. Environ 60 pages, un million d'octets d'APK.
2. Mode pile : nouvelle carte au mouvement (immobile, mouvement, immobile), même numéro ou dos compris. Demandera un ADR.
3. Mise à jour des dépendances d'outillage signalées par `npm audit` (`tar` et `cross-spawn`, via `@capacitor/cli` et `eslint`) : n'entrent pas dans l'APK.

## À vérifier
- Lecture du numéro des cartes françaises : 10 / 15 sur une lecture (chiffre voisin collé, numéro non lu).
- Autres fonds et reflets.
- Seuils de détection (`DEFAULT_PRESENCE_SETTINGS`, niveau de cellule changée).
- Dos de carte : sortira en `unreadable` une fois la lecture du numéro en place.
- Voir les `TODO(à vérifier)` des ADR.
