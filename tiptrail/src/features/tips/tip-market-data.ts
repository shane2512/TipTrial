import type { Timeframe, TokenData } from '../../../../proxy/contracts'
import { getCandles, MarketDataError } from '../market-data/market-data'
import { candleOpen, daySeconds, peakSince } from './tip-calculations'

const intervals = { minute: 60, hour: 3600, day: daySeconds } satisfies Record<Timeframe, number>

export async function priceAt(pool: string, mint: string, timestamp: number, signal: AbortSignal) {
  for (const timeframe of ['minute', 'hour'] as const) {
    try {
      const { candles } = await getCandles(pool, { mint, timeframe, beforeTimestamp: timestamp, limit: 1 }, signal)
      const open = candleOpen(candles, timestamp, intervals[timeframe])
      if (open !== undefined) return { open, approximate: timeframe === 'hour' }
    } catch (error) {
      if (!(error instanceof MarketDataError && error.code === 'historical_unavailable')) throw error
    }
  }
  return null
}

export async function getEntry(token: Pick<TokenData, 'address' | 'pools'>, timestamp: number, signal: AbortSignal) {
  for (const { address: pool } of token.pools) {
    const price = await priceAt(pool, token.address, timestamp, signal)
    if (price) return { pool, ...price }
  }
  return null
}

export async function getPeak(pool: string, mint: string, tip: number, tokens: number, signal: AbortSignal) {
  const asOf = Math.floor(Date.now() / 1000)
  const age = asOf - tip
  const timeframe = age <= 999 * intervals.minute ? 'minute' : age <= 999 * intervals.hour ? 'hour' : 'day'
  const seconds = intervals[timeframe]
  const first = Math.floor(tip / seconds) * seconds
  const limit = 1000
  let beforeTimestamp: number | undefined
  let peak: ReturnType<typeof peakSince>
  while (true) {
    const { candles } = await getCandles(pool, { mint, timeframe, beforeTimestamp, limit }, signal)
    const page = peakSince(candles, tip, asOf, seconds, tokens)
    if (page && (!peak || page.value >= peak.value)) peak = page
    const oldest = Math.min(...candles.map(([start]) => start))
    if (!candles.length || oldest <= first) break
    if (beforeTimestamp !== undefined && oldest > beforeTimestamp) {
      throw new MarketDataError('historical_unavailable')
    }
    beforeTimestamp = oldest - 1
  }
  return { peak, timeframe }
}
