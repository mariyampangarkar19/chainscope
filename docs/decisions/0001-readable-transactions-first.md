# 0001: Readable transactions first, browser-only

Date: 2026-12-24 · Status: accepted

## Context

The first plan for ChainScope was an intelligence platform: ingest wallets into Postgres, compute features, flag anomalies. That needs a server, a database and a lot of plumbing before anyone sees anything.

The more common pain is simpler: a single transaction on an explorer is a wall of references, and people can't tell what happened.

## Decision

Stage 1 is a transaction reader. It runs entirely in the browser against Solana JSON-RPC (`jsonParsed`), with a pure TypeScript decoder and no backend. Stack: Vite, React, TypeScript, Tailwind, Vitest, GitHub Pages.

## Consequences

- Free to host and run; ships as a static site.
- The decoder is reusable later by a backend (same TypeScript, or ported).
- Public RPC rate limits apply; a provider key can be configured.
- Anomaly detection and wallet tracking move to later stages.
