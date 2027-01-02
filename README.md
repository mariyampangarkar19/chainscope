# ChainScope

**Read any Solana transaction in plain English.**

Block explorers show what the chain stores: base58 hashes, program IDs, token accounts and instruction data. ChainScope shows what a person wants to know: who paid, what moved, and what each step did.

![ChainScope explaining a swap](docs/screenshots/swap.png)

> **Live:** https://mariyampangarkar19.github.io/chainscope/ · **Status:** stage 1 foundation. Reads live Solana data, plus three offline demos. See [Roadmap](#roadmap).

## What it does today

| | |
|---|---|
| **One sentence first** | Every transaction opens with what happened: *"You swapped 1 SOL for 187.42 USDC on Jupiter Aggregator v6."* |
| **What changed** | Net gains and losses per wallet, read from the balances before and after, so it works even for programs ChainScope can't decode yet |
| **Step by step** | Each instruction as a sentence, with the inner steps one program asked of another |
| **Names, not hashes** | Known programs and tokens are named; token accounts read as *"your USDC account"*; addresses are short and one click to copy |
| **Jargon explained** | Slot, fee payer, compute units, token account and more show a plain definition on hover or tap |
| **Failures explained** | Which step failed and why (*"Step 6 failed: Slippage tolerance exceeded"*), and a note that nothing moved |
| **Read from any side** | Open a transaction from a wallet's activity list and "You" becomes that wallet |
| **Raw data one click away** | Program logs and the full JSON stay available, folded away |

## Run it

```bash
cd web
npm install
npm run dev        # http://localhost:5173
```

The demos need nothing. **Live transactions need an RPC endpoint that accepts browser requests:** the free public mainnet endpoint answers `403 Access forbidden` to any request sent from a web page.

1. Create a free [Helius](https://www.helius.dev) account and copy the mainnet RPC URL (it contains your key).
2. In the Helius dashboard, add an access control rule that only allows `mariyampangarkar19.github.io` (and `localhost` for development). The URL ships inside the site, so this rule is what keeps the key from being reused elsewhere.
3. Local: copy `web/.env.example` to `web/.env.local` and set `VITE_RPC_URL_MAINNET`.
4. Live site: add a repository variable `RPC_URL_MAINNET` (Settings > Secrets and variables > Actions > Variables). The deploy workflow passes it to the build.

For stronger protection later, put the key behind a small proxy (Helius publishes an open-source one for Cloudflare Workers) and point `RPC_URL_MAINNET` at the proxy.

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server with hot reload |
| `npm test` | Unit tests for the decoder (Vitest) |
| `npm run lint` / `npm run typecheck` | Oxlint and TypeScript |
| `npm run build` | Static site in `web/dist` |

Try the demos on the home page, or paste any mainnet signature.

## Stack

Chosen to be free to run and fast to build on.

| Piece | Choice | Why |
|---|---|---|
| App | Vite, React 19, TypeScript | Fast builds, typed end to end |
| Styling | Tailwind CSS v4; Bricolage Grotesque + JetBrains Mono (self-hosted via Fontsource) | "Pixel night" theme: window-style panels, steps drawn as chained blocks, pixel-art city drawn in SVG (no image files) |
| Data | Solana JSON-RPC (`jsonParsed`) called from the browser | No backend and no database for stage 1 |
| Decoding | Plain TypeScript, pure functions | Easy to test with fixtures, no SDK weight |
| Tests | Vitest | Same config as Vite |
| Hosting | GitHub Pages (static) | Free; hash routing means no server config |
| CI | GitHub Actions | Lint, typecheck, test and build on every PR |

## Project layout

```
web/
  src/
    app/            # routing, layout, URL state (network), async hook
    pages/          # Home, Transaction, Address, NotFound
    components/
      tx/           # Summary, What changed, Step by step, Details, Accounts, Technical view
      ui/           # Card, Badge, AddressChip, Term (glossary tooltip), CopyButton, states
    lib/
      solana/       # RPC client and response types
      decode/       # raw transaction -> readable story (the core)
      registry/     # known programs and tokens
      format/       # amounts (bigint, no floats), addresses, time
      glossary.ts   # plain definitions for jargon
    fixtures/       # offline demo transactions in real RPC format
docs/
  ARCHITECTURE.md
  decisions/        # short records of why things are the way they are
```

## Roadmap

- [x] **1. Readable transactions:** summary sentence, balance changes, steps, glossary, failures, address activity
- [ ] **2. Wider coverage:** token names from on-chain metadata, decoders for Jupiter routes, Raydium, Orca, NFTs and staking, USD values
- [ ] **3. Wallet story:** a wallet's history as a readable feed with filters, counterparties named, CSV export
- [ ] **4. Ask about it:** optional LLM explanation that may only restate computed numbers, checked by code
- [ ] **5. Watch and flag:** tracked wallets, unusual-activity flags with the transactions behind them

## Scope and limits

ChainScope reads public chain data only. It never asks for keys and never moves funds. Its sentences are a reading aid: the raw data is always one click away for anyone who wants to check.

Architecture and design notes: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

---
Mariyam Pangarkar · [LinkedIn](https://linkedin.com/in/mariyam-pangarkar) · [Portfolio](https://mariyampangarkar19.github.io)
