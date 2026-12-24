export const LAMPORTS_PER_SOL = 1_000_000_000n

/**
 * Turns raw integer units into a readable decimal string without floating
 * point, so large token amounts never lose precision.
 */
export function formatUnits(raw: bigint, decimals: number, maxFraction = 6): string {
  const negative = raw < 0n
  const abs = negative ? -raw : raw
  const base = 10n ** BigInt(decimals)
  const whole = abs / base
  let fraction = (abs % base).toString().padStart(decimals, '0').slice(0, maxFraction)
  fraction = fraction.replace(/0+$/, '')
  const wholeText = whole.toLocaleString('en-US')
  const text = fraction ? `${wholeText}.${fraction}` : wholeText
  return negative ? `-${text}` : text
}

export function formatSol(lamports: bigint, maxFraction = 6): string {
  return formatUnits(lamports, 9, maxFraction)
}

/** "+1.5" / "-0.25" for balance-change tables. */
export function signed(raw: bigint, decimals: number): string {
  const text = formatUnits(raw, decimals)
  return raw > 0n ? `+${text}` : text
}
