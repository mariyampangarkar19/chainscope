import type { ParsedInstruction } from '../solana/types'
import { PROGRAMS } from '../registry/programs'
import { shortAddress } from '../format/address'
import { formatSol, formatUnits } from '../format/amount'
import { base58Decode, readU32LE, readU64LE } from './base58'
import type { DecodeContext } from './context'

export interface Step {
  programId: string
  programName: string
  /** Short plain-language sentence, e.g. "You sent 0.5 SOL to 9wFF…AWWM". */
  text: string
  /** The raw instruction type when the network parsed it, e.g. "transferChecked". */
  type?: string
  /** True when ChainScope could not read the instruction's meaning. */
  opaque: boolean
  /** Instructions this one triggered inside other programs. */
  children: Step[]
}

type Info = Record<string, unknown>
const str = (v: unknown) => (typeof v === 'string' ? v : undefined)

function tokenAmountText(info: Info, ctx: DecodeContext): string {
  const checked = info.tokenAmount as { amount: string; decimals: number } | undefined
  const account = str(info.source) ?? str(info.destination) ?? str(info.account)
  const mint = str(info.mint) ?? (account ? ctx.tokenAccounts.get(account)?.mint : undefined)
  const symbol = mint ? ctx.symbol(mint) : 'tokens'
  const raw = checked?.amount ?? str(info.amount)
  const decimals = checked?.decimals ?? ctx.decimalsFor(mint)
  if (raw === undefined) return symbol
  if (decimals === undefined) return `${raw} raw units of ${symbol}`
  return `${formatUnits(BigInt(raw), decimals)} ${symbol}`
}

function subject(ctx: DecodeContext, address: string | undefined): string {
  return ctx.label(address ? ctx.ownerOf(address) : undefined)
}

function describeSystem(type: string, info: Info, ctx: DecodeContext): string | undefined {
  switch (type) {
    case 'transfer':
      return `${ctx.label(str(info.source))} sent ${formatSol(BigInt(info.lamports as number))} SOL to ${ctx.label(str(info.destination))}`
    case 'createAccount':
    case 'createAccountWithSeed':
      return `${ctx.label(str(info.source))} created a new account ${shortAddress(str(info.newAccount) ?? '')} and funded it with ${formatSol(BigInt(info.lamports as number))} SOL`
    case 'assign':
      return `Handed control of ${ctx.label(str(info.account))} to ${ctx.label(str(info.owner))}`
    case 'advanceNonce':
      return 'Used a stored nonce so this transaction could be signed in advance'
  }
}

function describeToken(type: string, info: Info, ctx: DecodeContext): string | undefined {
  switch (type) {
    case 'transfer':
    case 'transferChecked':
      return `${subject(ctx, str(info.source))} sent ${tokenAmountText(info, ctx)} to ${subject(ctx, str(info.destination))}`
    case 'mintTo':
    case 'mintToChecked':
      return `Created ${tokenAmountText(info, ctx)} and gave it to ${subject(ctx, str(info.account))}`
    case 'burn':
    case 'burnChecked':
      return `Destroyed ${tokenAmountText(info, ctx)} from ${subject(ctx, str(info.account))}`
    case 'closeAccount':
      return `Closed ${ctx.label(str(info.account))} and returned its SOL deposit to ${ctx.label(str(info.destination))}`
    case 'initializeAccount':
    case 'initializeAccount2':
    case 'initializeAccount3': {
      const mint = str(info.mint)
      return `Set up a ${mint ? ctx.symbol(mint) : 'token'} account for ${ctx.label(str(info.owner))}`
    }
    case 'syncNative':
      return `Updated the wrapped SOL balance of ${ctx.label(str(info.account))}`
    case 'approve':
    case 'approveChecked':
      return `Allowed ${ctx.label(str(info.delegate))} to spend up to ${tokenAmountText(info, ctx)} from ${ctx.label(str(info.source))}`
    case 'revoke':
      return `Removed spending permission on ${ctx.label(str(info.source))}`
  }
}

function describeAta(type: string, info: Info, ctx: DecodeContext): string | undefined {
  if (type === 'create' || type === 'createIdempotent') {
    const mint = str(info.mint)
    return `Opened a ${mint ? ctx.symbol(mint) : 'token'} account for ${ctx.label(str(info.wallet))} (paid by ${ctx.label(str(info.source))})`
  }
}

/** Compute Budget data is not parsed by the RPC, but its layout is tiny. */
function describeComputeBudget(data: string | undefined): string | undefined {
  if (!data) return undefined
  try {
    const bytes = base58Decode(data)
    if (bytes[0] === 2 && bytes.length >= 5) {
      return `Allowed up to ${readU32LE(bytes, 1).toLocaleString('en-US')} compute units`
    }
    if (bytes[0] === 3 && bytes.length >= 9) {
      return `Paid a priority tip of ${readU64LE(bytes, 1).toLocaleString('en-US')} micro-lamports per compute unit to be processed sooner`
    }
  } catch {
    return undefined
  }
}

function describeOne(ix: ParsedInstruction, ctx: DecodeContext): Omit<Step, 'children'> {
  const known = PROGRAMS[ix.programId]
  const name = known?.name ?? shortAddress(ix.programId)
  const parsed = ix.parsed
  let text: string | undefined
  let type: string | undefined

  if (typeof parsed === 'string') {
    // The memo program is parsed as the memo text itself.
    text = ix.program === 'spl-memo' ? `Added a note: "${parsed}"` : parsed
  } else if (parsed) {
    type = parsed.type
    const info = parsed.info ?? {}
    if (ix.program === 'system') text = describeSystem(type, info, ctx)
    else if (ix.program === 'spl-token' || ix.program === 'spl-token-2022') text = describeToken(type, info, ctx)
    else if (ix.program === 'spl-associated-token-account') text = describeAta(type, info, ctx)
  } else if (ix.programId === 'ComputeBudget111111111111111111111111111111') {
    text = describeComputeBudget(ix.data)
  }

  if (text) return { programId: ix.programId, programName: name, text, type, opaque: false }
  return {
    programId: ix.programId,
    programName: name,
    text: type ? `${name}: ${type}` : known ? `Used ${name}. ${known.blurb}` : `Called program ${name}`,
    type,
    opaque: !type,
  }
}

/** Top-level steps, each with the inner instructions it triggered. */
export function describeSteps(
  instructions: ParsedInstruction[],
  inner: { index: number; instructions: ParsedInstruction[] }[] | undefined,
  ctx: DecodeContext,
): Step[] {
  const innerByIndex = new Map((inner ?? []).map((group) => [group.index, group.instructions]))
  return instructions.map((ix, i) => ({
    ...describeOne(ix, ctx),
    children: (innerByIndex.get(i) ?? []).map((child) => ({ ...describeOne(child, ctx), children: [] })),
  }))
}
