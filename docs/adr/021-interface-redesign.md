# ADR 021 : refonte de l'interface

- Statut : Accepté (mise en œuvre en 4 PR ; PR 1 faite)
- Date : 2026-12-06

## Contexte
L'écran actuel est une page unique qui empile commandes, diagnostics, total, progression, export et journal. Le téléphone est fixé sur un support au-dessus de la table : le numéro lu doit se voir d'un coup d'œil, et la page de scan ne doit pas changer de taille selon son contenu. À terme, le téléphone sera lié à un outil qui passe les cartes une à une.

## Décision
- **Trois onglets** : Scan, Récap, Export. La barre est en bas sur téléphone en portrait, sur le côté en écran large.
- **Scan** : aucune liste, aucun défilement, quel que soit le format. Numéro lu en grand, aperçu caméra avec cadre de visée à quatre coins, bandeau d'état coloré (vert comptée, orange en lecture, rouge illisible) avec le total, boutons Calibrer et Arrêter. En écran large et plus large que haut : caméra à gauche, informations centrées à droite ; en portrait sur tablette : une colonne centrée.
- **Récap** : un onglet à part avec sélecteur Cartes / Sets ; seule la liste défile, l'en-tête et les boutons restent fixes. Corrections − / +, progression par set, journal et remise à zéro.
- **Feuille du bas** pour les détails (diagnostic, journal, numéros manquants, confirmations) : rien ne se déplace, et plus de `window.confirm`.
- **Style** sobre, façon iOS : un seul accent bleu, vert, orange et rouge réservés à l'état du scan, grands éléments tactiles (48 px).
- **Thèmes clair et sombre** suivant le réglage du téléphone, sans réglage dans l'app. Les barres système prennent la couleur de fond de la page (`colors.xml` et `values-night`, à garder identiques à `--bg`).
- **Aucune bibliothèque d'interface** : variables CSS (`app/src/styles/`) et composants maison.
- **Pas de retour vibrant ni sonore.**
- Mise en œuvre par étapes : fondations visuelles, écran de scan, Récap, export et finitions. L'ancienne page reste en place jusqu'à son remplacement. La logique métier ne change pas.

## Alternatives rejetées
- Angular Material ou autre bibliothèque : poids et styles à contourner pour un écran simple.
- Réglage de thème dans l'app : le téléphone suffit.
- Tout refaire en une PR : une régression native passerait inaperçue.

## Conséquences
- Un format « paysage » et un format « tablette » à tester, en plus du portrait.
- Le mode pile s'appuie sur la nouvelle interface, après la refonte.
