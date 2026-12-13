import { getSellQuote, MarketDataError } from '../market-data/market-data'
import { minimumTips } from './sender-scores'
import { daySeconds, rawPosition, returnAt24h } from './tip-calculations'
import type { SavedTip } from './tip-history'
import { priceAt } from './tip-market-data'

async function checkQuote(tip: SavedTip, signal: AbortSignal) {
  try {
    const amount = rawPosition(tip.sizeUsd, tip.entry.open, tip.token.decimals).toString()
    await getSellQuote(tip.token.address, amount, signal)
    return 'sellable'
  } catch (error) {
    if (error instanceof MarketDataError && error.code === 'no_sell_route') return 'no_route'
    return 'unknown'
  }
}

async function checkReturn(tip: SavedTip, now: number, signal: AbortSignal) {
  const target = Math.floor(Date.parse(tip.tipTime) / 1000) + daySeconds
  if (target > now) return { result: undefined, failed: false }
  try {
    const price = await priceAt(tip.entry.pool, tip.token.address, target, signal)
    return { result: price ? returnAt24h(tip.entry.open, price.open) : undefined, failed: false }
  } catch {
    return { result: undefined, failed: true }
  }
}

export async function checkSenders(groups: Map<string, SavedTip[]>, signal: AbortSignal) {
  const results = new Map<string, Awaited<ReturnType<typeof checkTip>>[]>()
  const now = Math.floor(Date.now() / 1000)
  for (const [sender, tips] of groups) {
    if (tips.length < minimumTips) continue
    const scores = []
    for (const tip of tips) {
      if (signal.aborted) throw new Error('Score check canceled.')
      scores.push(await checkTip(tip, now, signal))
    }
    results.set(sender, scores)
  }
  return results
}

async function checkTip(tip: SavedTip, now: number, signal: AbortSignal) {
  const [quote, price] = await Promise.all([checkQuote(tip, signal), checkReturn(tip, now, signal)])
  return { quote, ...price }
}
