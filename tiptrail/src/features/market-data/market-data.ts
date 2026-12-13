import type { CandleData, SellQuote, Timeframe, TokenData } from '../../../../proxy/contracts'

export class MarketDataError extends Error {
  constructor(readonly code: string) {
    super(code)
  }
}

async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const baseUrl = process.env.EXPO_PUBLIC_TIPTRAIL_PROXY_URL?.replace(/\/+$/, '')
  if (!baseUrl) throw new MarketDataError('proxy_not_configured')

  try {
    const response = await fetch(`${baseUrl}${path}`, { signal })
    const result = await response.json()
    if (!response.ok) {
      throw new MarketDataError(typeof result?.error === 'string' ? result.error : 'upstream_unavailable')
    }
    return result as T
  } catch (error) {
    if (error instanceof MarketDataError || signal?.aborted) throw error
    throw new MarketDataError('network_error')
  }
}

export function getToken(mint: string, signal?: AbortSignal) {
  return get<TokenData>(`/token/${encodeURIComponent(mint)}`, signal)
}

export function getCandles(
  pool: string,
  options: { mint: string; timeframe: Timeframe; beforeTimestamp?: number; limit?: number },
  signal?: AbortSignal,
) {
  const query = new URLSearchParams({ token: options.mint, timeframe: options.timeframe })
  if (options.beforeTimestamp !== undefined) query.set('before_timestamp', String(options.beforeTimestamp))
  if (options.limit !== undefined) query.set('limit', String(options.limit))
  return get<CandleData>(`/ohlcv/${encodeURIComponent(pool)}?${query}`, signal)
}

export function getSellQuote(mint: string, amount: string, signal?: AbortSignal) {
  const query = new URLSearchParams({ mint, amount })
  return get<SellQuote>(`/quote?${query}`, signal)
}
