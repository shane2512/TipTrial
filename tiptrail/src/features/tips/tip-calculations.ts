export const daySeconds = 24 * 60 * 60

export function followUpAt(tipTime: string, now: number) {
  const target = Date.parse(tipTime) + daySeconds * 1000
  return Number.isFinite(target) && target > now ? target : undefined
}
export const entrySizes = [50, 500, 5000] as const
export type EntrySize = (typeof entrySizes)[number]

export function candleOpen(candles: readonly (readonly number[])[], timestamp: number, seconds: number) {
  const start = Math.floor(timestamp / seconds) * seconds
  const open = candles.find((candle) => candle[0] === start)?.[1]
  return typeof open === 'number' && Number.isFinite(open) && open > 0 ? open : undefined
}

export function rawPosition(sizeUsd: EntrySize, open: number, decimals: number): bigint {
  if (!Number.isFinite(open) || open <= 0 || !Number.isInteger(decimals) || decimals < 0 || decimals > 255) {
    throw new Error('The entry price or token decimals are invalid.')
  }
  const [coefficient, exponent] = open.toExponential().split('e')
  const digits = coefficient.replace('.', '')
  const shift = decimals + digits.length - 1 - Number(exponent)
  const divisor = BigInt(digits)
  const amount =
    shift >= 0
      ? (BigInt(sizeUsd) * 10n ** BigInt(shift)) / divisor
      : BigInt(sizeUsd) / (divisor * 10n ** BigInt(-shift))
  if (amount < 1n || amount > (1n << 64n) - 1n) throw new Error('Position is outside the mint raw-unit range.')
  return amount
}

export function peakSince(
  candles: readonly (readonly number[])[],
  tip: number,
  asOf: number,
  seconds: number,
  tokens: number,
) {
  let peak: { value: number; timestamp: number } | undefined
  for (const [start, , , , close] of candles) {
    const timestamp = start + seconds
    const value = tokens * close
    if (
      timestamp > tip &&
      timestamp <= asOf &&
      Number.isFinite(value) &&
      value > 0 &&
      (!peak || value > peak.value || (value === peak.value && timestamp < peak.timestamp))
    ) {
      peak = { value, timestamp }
    }
  }
  return peak
}

export function returnAt24h(open: number, priceAt24h: number) {
  return priceAt24h / open - 1
}

export function formatUsdc(raw: string) {
  const padded = raw.padStart(7, '0')
  const whole = padded.slice(0, -6).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  const fraction = padded.slice(-6).replace(/0{1,4}$/, '')
  return `${whole}.${fraction}`
}
