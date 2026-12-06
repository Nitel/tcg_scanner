# ADR 019 : catalogue de tous les sets, progression par set

- Statut : Accepté (à confirmer sur téléphone)
- Date : 2026-12-06
- Amende les ADR 004, 005 et 007

## Contexte
Le catalogue ne couvrait que l'OP18 : les autres cartes sortaient en `other_set`, sans set, couleur ni rareté, ce qui ne permettait pas d'analyser un lot. L'ADR 005 limitait le périmètre à l'OP18.

## Décision
- Le script lit les **62 listes anglaises** du site (boosters, extras, premium, decks, promotions, autres produits) et produit `catalog.all.json`, toujours **ignoré par git**. Le recoupement avec la liste française (`--check-fr`) reste optionnel et porte sur l'OP-18.
- **Une entrée par numéro.** `set_id` est le **set d'origine**, tiré du numéro : `OP17-119` est du set `OP17`, même réimprimée dans l'OP-18 ; les promotions sont dans `P`. Cela remplace le sens de l'ADR 004 (« produit qui contient la carte »).
- `products` liste tous les produits dont une liste contient le numéro (réimpressions comprises). La rareté et les couleurs viennent de l'entrée de base, quelle que soit la liste.
- Catégories de l'export : `op18` = carte présente dans le produit OP18 (`products`), `other_set` = tout autre numéro valide, **avec set, couleur et rareté** quand le catalogue le connaît ; ces champs ne sont vides que pour un numéro inconnu, rangé en dernier.
- **Progression par set** : pour chaque set dont au moins une carte est comptée, cartes différentes possédées sur total du set (numéros de base du set d'origine, versions alternatives exclues). La langue et la quantité ne comptent pas. Les numéros manquants sont listés. Le JSON d'export contient `progress`. Le total des promotions (`P`) est approximatif : de nouvelles sortent.
- Le script s'arrête sans rien écrire sur une page inattendue, une rareté inconnue, deux listes en désaccord ou un numéro sans entrée de base.

## Relevé du 2026-12-06
2 969 cartes dans 62 sets, 278 Ko. OP18 : 119 cartes d'origine et 6 réimpressions, soit les 125 du produit. Raretés : C 1236, R 587, UC 543, SR 305, L 146, SEC 43, P 109. Aucun cas inexpliqué ; liste française de l'OP-18 identique. Les 46 numéros du jeu d'essai (OP18 et EB05) y figurent. Environ 22 Mo téléchargés, une fois.

## Alternatives rejetées
- Garder le set du produit pour `set_id` : une réimpression et son original auraient des sets différents, et la progression n'aurait pas de sens.
- Recouper les 62 listes avec le site français : double les requêtes pour un gain faible.
- Deviner une rareté manquante : exclu (règle de travail 6).

## Conséquences
- Même cadre légal qu'avant, avec une extraction plus large : le catalogue et les pages restent sur la machine du développeur, l'APK qui l'embarque n'est pas distribué. Le site indique que son contenu ne peut pas être reproduit sans autorisation.
- Une nouvelle sortie impose de régénérer le catalogue et de reconstruire l'app.
- Un deck d'initiation contient surtout des réimpressions : son total (`ST24` : 5) ne compte que ses cartes d'origine.
- Le périmètre produit reste l'OP18 pour le tri (ADR 005) ; seul le catalogue s'élargit.
