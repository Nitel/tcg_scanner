# ADR 018 : langue de la carte (EN ou FR)

- Statut : Accepté (amendé par ADR 020)
- Date : 2026-12-04
- Amende les ADR 002 et 007

## Contexte
L'ADR 002 ignorait la langue. Le rangement et la revente séparent pourtant les cartes anglaises et françaises. Le texte que ML Kit lit déjà sur l'image contient de quoi la déterminer.

## Décision
- La langue se déduit du texte lu, sans traitement d'image en plus : mots courants de chaque langue (`votre`, `Personnage`, `Contre`, `Jouée` contre `your`, `Character`, `Counter`, `On Play`), accents ignorés, et la marque imprimée `MADE IN JAPAN FR` ou `EN` qui compte davantage.
- Une langue n'est retenue qu'avec au moins 2 indices et au moins 3 fois ceux de l'autre. Sinon elle reste **inconnue** : une carte inconnue n'est jamais fusionnée avec les EN ni les FR.
- Les indices s'accumulent sur plusieurs lectures. Une carte est comptée dès que son numéro et sa langue sont connus, après 3 lectures sans langue, ou à sa sortie (ADR 006, 017).
- Le total compte par numéro et par langue. L'export aura une colonne `language` et une ligne par (catégorie, numéro, langue) ; la valeur inconnue sera vide.
- Le numéro reste la clé d'identification. Le catalogue ne dépend pas de la langue.
- La lecture des numéros corrige désormais les confusions de caractères : ML Kit lit parfois `EB05` en `EBO5`.

## Mesures (2026-12-04)
46 photos réelles : 31 anglaises (OP18) et 15 françaises (EB05), un seul téléphone, bois blanc. Une seule lecture par photo :

| | Langue juste | Fausse | Inconnue | Numéro juste | Numéro faux |
|---|---|---|---|---|---|
| Anglais | 29 / 31 | 0 | 2 | 30 / 31 | 0 |
| Français | 14 / 15 | 0 | 1 | 10 / 15 | 0 |

Les listes de mots ont été établies en ayant ces photos sous les yeux : ces chiffres sont **optimistes**. Aucune carte n'est mal classée, mais l'échantillon est petit (un set français) et aucune carte française d'OP18 n'a été essayée.

Numéros français : la correction des confusions fait passer de 4 à 10 lectures sur 15 (aucune fausse). Les 5 autres : deux avec le chiffre voisin collé (`EB05-0105`), trois sans numéro lu ; de nouvelles tentatives peuvent compenser.

En direct sur téléphone : essais concluants avec des cartes anglaises et françaises.

## Alternatives rejetées
- Lire le code `EN` ou `FR` imprimé sur le bord : trop petit et vertical, lu seulement 2 fois sur 31.
- Détecter la langue sur l'image (visuel) : hors périmètre (ADR 002).
- Deviner à tout prix : une carte mal rangée coûte plus qu'une carte « inconnue ».

## Conséquences
- Les totaux enregistrés avant cette version restent lisibles, avec une langue inconnue.
- Une carte sans texte d'effet (vanille) dont le texte est mal lu pourra rester inconnue.
- Les mots ajoutés ou modifiés doivent être rejoués sur les photos du jeu d'essai local.
