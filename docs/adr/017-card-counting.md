# ADR 017 : comptage par passage

- Statut : Accepté (amendé par ADR 020)
- Date : 2026-11-28
- Précise l'ADR 006

## Contexte
L'ADR 006 compte une carte par passage et prévoit qu'un numéro différent, sans sortie, compte comme une nouvelle carte. Une lecture isolée erronée ajouterait alors une carte qui n'existe pas.

## Décision
- Un numéro lu deux fois de suite compte la carte (ADR 018 : une fois sa langue connue ; ADR 020 : deux lectures identiques au lieu d'une).
- Pour changer de numéro pendant le même passage, le nouveau numéro doit être lu **deux fois de suite** (les lectures vides n'interrompent pas la suite).
- Une fois la carte comptée, la lecture continue toutes les 300 ms au plus, pour voir une carte glissée dessus.
- Sortie sans aucune lecture : une carte `unreadable`.
- Un passage interrompu (app en arrière-plan, caméra arrêtée, recalibration) n'est pas compté.
- Le total est indépendant de la calibration ; il se remet à zéro par un bouton, avec confirmation.

## Alternatives rejetées
- Arrêter la lecture après la première : les cartes glissées l'une sur l'autre seraient perdues.
- Exiger deux lectures pour chaque carte : ralentit le cas normal, alors qu'aucune fausse lecture n'a été observée (ADR 008, 016).

## Conséquences
- Tout objet qui entre puis sort sans numéro (main, dos de carte) compte en `unreadable`.
- Après une interruption, une carte restée dans le cadre est vue comme nouvelle et peut être comptée deux fois.
- La lecture continue sollicite la batterie.
- Le total est sauvegardé dans IndexedDB après chaque changement (ADR 003) ; le passage en cours ne l'est pas.
