# ChainScope: architecture

Status: stage 1 (Dec 2026). The earlier plan (a Python ingestion and anomaly-detection pipeline) is now roadmap stages 3 to 5; see [decision 0001](decisions/0001-readable-transactions-first.md).

## The problem

A Solana transaction is stored as references: a list of account addresses, a list of instructions that point into that list by position, and before-and-after balances keyed by position too. Explorers show this faithfully, which is exactly why it is confusing. Reading one means holding a dozen 44-character addresses in your head and knowing that a "token account" is not a wallet.

ChainScope resolves the references for the reader.

## Principles

1. **Balances are the source of truth.** What a wallet gained or lost is computed from `preBalances`/`postBalances` and the token balance lists, not from instruction data. That works for every program, decoded or not.
2. **Instructions add the story.** Decoders turn known instructions into sentences. Unknown ones still show their program and are never hidden.
3. **Decoding is pure.** `decodeTransaction(rawTx, perspective)` takes RPC JSON and returns everything the UI shows. No network, no React, so it is tested with fixtures.
4. **Amounts are integers.** Raw units stay `bigint` until formatting. Floats never touch token amounts.
5. **Names over hashes, hashes never lost.** Every short address links to its page and copies in full; the raw JSON is one click away.
6. **No backend until one is needed.** The browser calls a Solana RPC endpoint directly. A server arrives only with a feature that needs one (caching, an API key that must stay secret, scheduled jobs).

## Data flow

```mermaid
flowchart LR
    U[Signature or address] --> P[Page]
    P -->|getTransaction jsonParsed| RPC[(Solana RPC)]
    RPC --> D[decodeTransaction]
    REG[Registry: programs, tokens] --> D
    D --> S[Summary sentence]
    D --> B[Balance changes]
    D --> ST[Steps + inner steps]
    D --> A[Accounts + roles]
    S & B & ST & A --> UI[Transaction page]
```

## Inside the decoder (`web/src/lib/decode`)

| File | Job |
|---|---|
| `context.ts` | `DecodeContext`: who "You" is, which accounts are token accounts and who owns them (from balances, and from create/initialize instructions for accounts opened and closed in the same transaction), and `label(address)` |
| `balances.ts` | Net change per wallet and asset. Token accounts fold into their owner; the fee is added back to the fee payer and shown separately; wrapped SOL is not counted twice |
| `instructions.ts` | One sentence per instruction for System, Token, Token-2022, Associated Token Account, Memo and Compute Budget (decoded from raw bytes); inner instructions attached to their parent |
| `classify.ts` | Picks the headline: swap, sent, received, setup, failed or other. Wrapped SOL counts as SOL; SOL movements under 0.01 are treated as rent or dust |
| `index.ts` | `decodeTransaction()` plus failure explanation (which step, and the clearest log line) |

### Adding a program

1. Add its address to `registry/programs.ts` with a one-line blurb. That alone names it everywhere.
2. If the RPC parses it (`ix.program` is set), add a `describeX(type, info, ctx)` in `instructions.ts`.
3. If it doesn't, decode `ix.data` (base58) the way Compute Budget is decoded, ideally from the program's published IDL.
4. Add a fixture and a test in `decode.test.ts`.

## UI (`web/src`)

- **Routes** (hash-based for static hosting): `/`, `/tx/:signature`, `/address/:address`. The network is `?cluster=devnet`; reading from another wallet's side is `?as=<address>`.
- **Transaction page:** summary card, What changed, Step by step, Details, Accounts involved, then logs and raw JSON folded away.
- **Address page:** the 25 most recent signatures; each opens the transaction from that wallet's side.
- **Glossary:** `lib/glossary.ts` holds one-sentence definitions; `<Term term="slot" />` renders the word with its definition on hover, focus or tap.
- **Demos:** `fixtures/demo.ts` holds three transactions in real RPC shape (transfer with memo, Jupiter swap, failed swap) with placeholder wallets, so the app and tests run offline.

## Costs

Stage 1 costs nothing to run: static hosting on GitHub Pages and the public RPC. The public RPC is rate limited, so heavy use moves to a free-tier provider key via `VITE_RPC_URL_MAINNET`. A key in a static site is visible to users, so once a paid key is used, a small proxy (a Cloudflare Worker on the free plan) should hold it.

## Later stages

- **Stage 2:** token metadata (Metaplex) and a token list for names and logos; USD values from a price API; decoders for the most-used DEX and NFT programs.
- **Stage 3:** wallet history as a readable feed; needs paging and caching, so likely the first small backend (Cloudflare Worker + KV or a Postgres free tier).
- **Stage 4:** optional LLM explanation. The model receives only computed facts and a code check rejects any number not in its input.
- **Stage 5:** the original intelligence plan: tracked wallets, feature jobs, anomaly flags with evidence. The schema sketch from v0 of this document is kept in git history.
