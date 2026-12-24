import type { ParsedTransaction } from '../solana/types'
import { programName } from '../registry/programs'
import { TOKENS, tokenSymbol } from '../registry/tokens'
import { shortAddress } from '../format/address'

export interface TokenAccountInfo {
  owner?: string
  mint: string
  decimals: number
}

/**
 * Everything the decoders need to turn raw addresses into names:
 * who is "you", which accounts are token accounts and who owns them.
 */
export class DecodeContext {
  readonly feePayer: string
  readonly perspective: string
  readonly tokenAccounts = new Map<string, TokenAccountInfo>()
  readonly mintDecimals = new Map<string, number>()

  constructor(tx: ParsedTransaction, perspective?: string) {
    const keys = tx.transaction.message.accountKeys
    this.feePayer = keys[0]?.pubkey ?? ''
    this.perspective = perspective || this.feePayer

    const balances = [...(tx.meta?.preTokenBalances ?? []), ...(tx.meta?.postTokenBalances ?? [])]
    for (const b of balances) {
      const address = keys[b.accountIndex]?.pubkey
      if (!address) continue
      this.tokenAccounts.set(address, {
        owner: b.owner ?? this.tokenAccounts.get(address)?.owner,
        mint: b.mint,
        decimals: b.uiTokenAmount.decimals,
      })
      this.mintDecimals.set(b.mint, b.uiTokenAmount.decimals)
    }

    // Token accounts opened and closed inside the same transaction (common for
    // wrapped SOL) never show up in the balance lists, so learn them from the
    // instructions that create them.
    const all = [
      ...tx.transaction.message.instructions,
      ...(tx.meta?.innerInstructions ?? []).flatMap((g) => g.instructions),
    ]
    for (const ix of all) {
      if (!ix.parsed || typeof ix.parsed === 'string') continue
      const info = ix.parsed.info as Record<string, string | undefined>
      const account = info.account
      const mint = info.mint
      const owner = info.owner ?? info.wallet
      if (!account || !mint || this.tokenAccounts.has(account)) continue
      if (ix.parsed.type.startsWith('initializeAccount') || ix.parsed.type.startsWith('create')) {
        this.tokenAccounts.set(account, { owner, mint, decimals: this.decimalsFor(mint) ?? 0 })
      }
    }
  }

  isYou(address: string | undefined): boolean {
    return !!address && address === this.perspective
  }

  /** Human name for any address in this transaction. */
  label(address: string | undefined): string {
    if (!address) return 'an unknown account'
    if (this.isYou(address)) return 'You'
    const program = programName(address)
    if (program) return program
    const mintToken = TOKENS[address]
    if (mintToken) return `${mintToken.symbol} token`
    const token = this.tokenAccounts.get(address)
    if (token) {
      const symbol = this.symbol(token.mint)
      const owner = token.owner ? this.label(token.owner) : 'someone'
      return owner === 'You' ? `your ${symbol} account` : `${owner}'s ${symbol} account`
    }
    return shortAddress(address)
  }

  /** The wallet behind a token account, or the address itself. */
  ownerOf(address: string): string {
    return this.tokenAccounts.get(address)?.owner ?? address
  }

  symbol(mint: string): string {
    return tokenSymbol(mint) ?? shortAddress(mint)
  }

  decimalsFor(mint: string | undefined): number | undefined {
    if (!mint) return undefined
    return this.mintDecimals.get(mint) ?? TOKENS[mint]?.decimals
  }
}
