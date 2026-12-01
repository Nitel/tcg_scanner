# Catalogue

```sh
npm run catalog:generate              # utilise les pages déjà téléchargées
npm run catalog:generate -- --refresh # les retélécharge
```

Écrit `app/public/catalog.op18.json` : numéro, set, couleurs et rareté de base, d'après la liste officielle anglaise recoupée avec la française (ADR 004). Le script s'arrête si la page a changé ou si les deux listes diffèrent.

Le catalogue et les pages (`cache/`) sont ignorés par git : le site indique que son contenu ne peut pas être reproduit sans autorisation. Reconstruire l'app (`npm run android:sync`) pour embarquer un nouveau catalogue.
