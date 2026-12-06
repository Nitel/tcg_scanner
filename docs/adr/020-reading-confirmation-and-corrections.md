# ADR 020 : lecture confirmée, journal et corrections manuelles

- Statut : Accepté
- Date : 2026-12-06
- Amende les ADR 017 et 018

## Contexte
Un faux numéro a été relevé en faible lumière (`OP10-089` apparu pour une carte `OP14-089`, à un chiffre près). Le catalogue ne peut pas le détecter : sur ses 2 969 numéros, **chacun a un voisin valide à un seul chiffre d'écart**. Sur la vraie carte immobile, 80 lectures du flux n'ont donné aucun faux numéro (15 / 16 justes avec l'image de l'app, 16 / 16 sur le coin du numéro) : l'erreur est ponctuelle, sans doute lors de la pose ou d'un mouvement. Jusqu'ici la première lecture comptait la carte, et une ligne fausse ne se corrigeait qu'en effaçant tout.

## Décision
- **Un numéro n'est compté qu'après deux lectures identiques de suite.** Les lectures vides ou ambiguës (plusieurs numéros) ne cassent pas la suite ; une lecture différente la recommence. Une carte lue une seule fois puis retirée est comptée `unreadable`, ce qui la signale au lieu de risquer un faux numéro. L'attente de la langue de l'ADR 018 reste : 3 lectures au plus sans langue claire.
- **Journal local** des 100 derniers comptages et corrections : numéro, langue, lectures confirmées, essais, indices de langue, heure. Stocké dans `localStorage`, jamais exporté ni envoyé ; il peut être perdu sans conséquence. Les 20 derniers sont visibles à l'écran.
- **Corrections manuelles** : boutons − et + sur chaque ligne du total et sur les illisibles. Une ligne à zéro disparaît ; les illisibles ne descendent pas sous zéro. Chaque correction est journalisée.

En direct, en faible lumière : essais concluants, sans faux numéro constaté.

## Alternatives rejetées
- Corriger un numéro suspect d'après le catalogue : impossible, tous les numéros ont un voisin valide.
- Trois lectures identiques : allonge l'attente de chaque carte pour un cas rare.
- Lire le coin du numéro seul, plus gros : pas d'amélioration mesurable sur la carte essayée (16 / 16 contre 15 / 16).

## Conséquences
- Chaque carte demande une lecture de plus, soit environ 0,2 seconde.
- Une carte retirée très vite compte en `unreadable` au lieu d'un numéro possiblement juste.
- Une erreur **systématique** (même faux numéro à chaque image) passerait encore : le journal permettra de la repérer.
- Le total ne se corrige que par ligne entière, pas par langue d'une ligne fusionnée.
