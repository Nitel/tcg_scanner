# ui

Écrans et composants Angular. N'importe pas `infrastructure` : les adapters sont fournis par `app.config.ts`.

- `scanner.store.ts` : état partagé par les écrans (caméra, lecture, total, catalogue, export). Il relie les classes de `application` à des signaux, sans règle métier.
- `scan/`, `recap/`, `export/` : un écran par onglet. `scan-view.ts` décide de l'état affiché au scan.
- `components/` : composants partagés (feuille du bas).
- `shell/` : barre d'onglets.
- `testing/` : ports factices pour les tests.

Les couleurs, formes et composants communs (boutons, pastilles, cartes) sont dans `app/src/styles/` (ADR 021).
