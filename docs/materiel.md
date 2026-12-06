# Réflexion matérielle : support des cartes

Document de travail, à reprendre **après la refonte de l'interface**. Rien n'est décidé.

## Contraintes données (2026-12-06)
- Lots de 200 à 300 cartes pour commencer, sans pochette.
- Fabrication à la main : carton, colle, matériel du commerce. Pas d'imprimante 3D, pas de découpe de bois.
- Retrait automatique des cartes visé à moyen terme : il faut y penser dès maintenant, car le montage conditionne la lecture.
- Le téléphone est fixé sur un support au-dessus de la table.

## Problème de la pile sous la caméra
Avec 0,3 mm par carte (`TODO(à vérifier)` : mesurer l'épaisseur de 100 cartes), 300 cartes font environ 9 cm. La carte du dessus s'éloigne de la caméra de ces 9 cm pendant le lot : le numéro rapetisse, la mise au point hésite, le cadre de visée ne correspond plus. Un plateau à ressort n'est pas réalisable en carton.

## Piste : un poste de passage
```
 [ pile d'entrée ]  →  [ poste de scan ]  →  [ pile de sortie ]
   (hauteur libre)     (même distance,        (hauteur libre)
                        même lumière)
```
- **Poste** : plaque de carton avec un évidement de 65 × 90 mm, assez profond pour une carte, ouvert sur deux côtés pour y glisser la carte.
- **Capot** en carton, bande LED USB diffuse (matériel du commerce), fenêtre pour la caméra à distance fixe. Supprime la lumière ambiante (cause du faux numéro relevé en faible lumière) et la recalibration.
- Chaque carte arrive au même endroit, à la même distance, sur le même fond : l'app sait déjà détecter l'entrée et la sortie. La hauteur de la pile n'a plus d'importance.
- Retrait automatique : le même poste, en tunnel droit ouvert aux deux bouts, avec un poussoir à l'entrée et une éjection à la sortie. À prévoir dès le départ : ouvertures alignées, fond lisse.
- Conséquence logicielle : le mode pile (lecture sur place) devient inutile avec ce montage. Priorités : vitesse de lecture, détection fiable entre deux cartes rapprochées. Estimation à mesurer : environ 1 s par carte, soit 5 minutes pour 300 cartes.

## À mesurer avant de construire
1. Épaisseur de 100 cartes.
2. Distance minimale de mise au point du téléphone sur un petit texte (la caméra doit pouvoir lire le numéro depuis le capot).
3. Temps réel entre deux cartes avec l'app actuelle.

## Questions ouvertes
- Direction « poste de passage » à valider, contre « pile sous la caméra ».
- Plan du poste (dimensions, étapes de collage) à dessiner, par exemple en schéma à ouvrir dans le navigateur.
- Mode d'alimentation automatique, quand le moment sera venu.
