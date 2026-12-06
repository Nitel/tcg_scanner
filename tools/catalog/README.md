# Catalogue

```sh
npm run catalog:generate                    # utilise les pages déjà téléchargées
npm run catalog:generate -- --refresh       # les retélécharge (une soixantaine de pages)
npm run catalog:generate -- --check-fr      # compare aussi avec la liste française de l'OP-18
```

Écrit `app/public/catalog.all.json` : numéro, set d'origine, produits, couleurs et rareté de base de **tous les sets**, d'après les listes officielles anglaises (ADR 004 et 019). Le script s'arrête sans rien écrire si une page a changé, si deux listes se contredisent ou si un numéro n'a pas d'entrée de base.

Le catalogue et les pages (`cache/`, environ 22 Mo) sont ignorés par git : le site indique que son contenu ne peut pas être reproduit sans autorisation. Reconstruire l'app (`npm run android:sync`) pour embarquer un nouveau catalogue.
