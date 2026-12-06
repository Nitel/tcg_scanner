# ui

Écrans et composants Angular. N'importe pas `infrastructure` : les adapters sont fournis par `app.config.ts`.

- `scanner.store.ts` : état partagé par les écrans (caméra, lecture, total, catalogue, export). Il relie les classes de `application` à des signaux, sans règle métier.
- `scan/`, `recap/`, `export/` : un écran par onglet.
- `shell/` : barre d'onglets.
- `testing/` : ports factices pour les tests.
