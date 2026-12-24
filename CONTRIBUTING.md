# Working on ChainScope

- Node 22. All app code lives in `web/`.
- Before pushing: `npm run lint && npm run typecheck && npm test` (CI runs the same plus a build).
- New program or token: see "Adding a program" in `docs/ARCHITECTURE.md`.
- Every decoder change gets a fixture-based test. Fixtures use the exact RPC JSON shape.
- Bigger choices (new dependency, a backend, a new data source) get a short note in `docs/decisions/`.
