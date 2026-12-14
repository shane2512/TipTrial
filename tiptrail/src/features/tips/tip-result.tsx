import { useQuery } from '@tanstack/react-query'
import { Button } from '@/features/shell/ui/button'
import { useEffect, useState } from 'react'
import { ActivityIndicator, Text, View } from 'react-native'
import type { TokenData } from '../../../../proxy/contracts'
import { CoinGeckoAttribution } from '../market-data/coingecko-attribution'
import { getSellQuote, MarketDataError } from '../market-data/market-data'
import { daySeconds, formatUsdc, rawPosition, returnAt24h, type EntrySize } from './tip-calculations'
import type { SavedTip } from './tip-history'
import { getEntry, getPeak, priceAt } from './tip-market-data'
import { TipSign } from './tip-sign'

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
const percentage = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2, signDisplay: 'always' })
const timestamp = (seconds: number) => new Date(seconds * 1000).toLocaleString()

export function TipResult({
  token,
  nickname,
  tipTime,
  sizeUsd,
  saved,
}: {
  token: Omit<TokenData, 'name'>
  nickname: string
  tipTime: Date
  sizeUsd: EntrySize
  saved?: SavedTip
}) {
  const tip = Math.floor(tipTime.getTime() / 1000)
  const target = tip + daySeconds
  const [now, setNow] = useState(() => Math.floor(Date.now() / 1000))
  useEffect(() => {
    const remaining = target * 1000 - Date.now()
    if (remaining <= 0) return
    const timer = setTimeout(() => setNow(Math.floor(Date.now() / 1000)), remaining + 100)
    return () => clearTimeout(timer)
  }, [target])

  const entryQuery = useQuery({
    queryKey: ['entry', token.address, tip],
    queryFn: ({ signal }) => getEntry(token, tip, signal),
    enabled: !saved,
    retry: false,
  })
  const entry = saved?.entry ?? entryQuery.data
  const pool = entry?.pool ?? ''
  const open = entry?.open
  const tokens = open === undefined ? 0 : sizeUsd / open
  let amount = ''
  if (open !== undefined) {
    try {
      amount = rawPosition(sizeUsd, open, token.decimals).toString()
    } catch {
      // The paper position can exceed the token program's quoteable range.
    }
  }
  const peak = useQuery({
    queryKey: ['peak', token.address, pool, tip, sizeUsd, open],
    queryFn: ({ signal }) => getPeak(pool, token.address, tip, tokens, signal),
    enabled: !!pool,
    retry: false,
  })
  const price24h = useQuery({
    queryKey: ['price-at-24h', token.address, pool, target],
    queryFn: ({ signal }) => priceAt(pool, token.address, target, signal),
    enabled: !!pool && now >= target,
    retry: false,
  })
  const quote = useQuery({
    queryKey: ['sell-quote', token.address, amount],
    queryFn: ({ signal }) => getSellQuote(token.address, amount, signal),
    enabled: !!amount,
    retry: false,
  })
  const noRoute = quote.error instanceof MarketDataError && quote.error.code === 'no_sell_route'
  const close = peak.data?.peak
  const after24h = open !== undefined && price24h.data ? returnAt24h(open, price24h.data.open) : undefined

  return (
    <View className="gap-3">
      <View className="gap-1">
        <Text className="text-xl font-mediumface text-white">
          {token.symbol}
          {nickname ? ` · tip from ${nickname}` : ''}
        </Text>
        <Text className="font-inter text-muted">{timestamp(tip)}</Text>
        {saved ? (
          <Text accessibilityLiveRegion="polite" className="font-mediumface text-base text-flame">
            {saved.signed ? 'Signed ✓' : 'Saved unsigned'}
          </Text>
        ) : null}
      </View>
      {!saved && entryQuery.isPending ? (
        <View className="gap-2" accessibilityLiveRegion="polite">
          <ActivityIndicator color="#ff7958" />
          <Text className="font-inter text-center text-muted">Loading historical data…</Text>
        </View>
      ) : !saved && entryQuery.isError ? (
        <View className="gap-2">
          <Text accessibilityLiveRegion="polite" className="font-inter text-white">
            Couldn’t load historical data.
          </Text>
          <Button onPress={() => void entryQuery.refetch()}>Retry</Button>
        </View>
      ) : !entry ? (
        <Text accessibilityLiveRegion="polite" className="font-inter text-white">
          Historical data unavailable for this token.
        </Text>
      ) : (
        <>
          <View className="gap-2 rounded-3xl bg-panel p-5" accessibilityLiveRegion="polite">
            <Text className="font-mediumface text-flame">Sell today</Text>
            {!amount ? (
              <Text className="font-inter text-white">
                Couldn’t get a quote. This amount cannot be represented in the mint’s raw units.
              </Text>
            ) : quote.isFetching ? (
              <Text className="font-inter text-muted">Getting a Jupiter quote…</Text>
            ) : quote.isError ? (
              <Text className="font-inter text-white">
                {noRoute ? 'No sell route found right now.' : "Couldn't get a quote."}
              </Text>
            ) : quote.data ? (
              <>
                <Text className="text-[41px] leading-[46px] font-mediumface tracking-[-1.6px] text-white">
                  {formatUsdc(quote.data.outAmount)}{' '}
                  <Text className="font-inter text-xl tracking-tight text-muted">USDC</Text>
                </Text>
                <Text className="font-inter text-muted">
                  Jupiter quote · {new Date(quote.data.quotedAt).toLocaleString()}
                </Text>
              </>
            ) : (
              <Text className="font-inter text-muted">Getting a Jupiter quote…</Text>
            )}
            <Text className="font-inter text-muted">A sale may return a different amount.</Text>
            {amount ? (
              <Button variant="secondary" isDisabled={quote.isFetching} onPress={() => void quote.refetch()}>
                {quote.isError && !noRoute ? 'Retry quote' : 'Refresh quote'}
              </Button>
            ) : null}
          </View>
          <View className="gap-2 py-2">
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <Text className="font-inter text-base text-muted">At tip time · paper</Text>
              <Text className="text-2xl font-mediumface text-muted">{dollars.format(sizeUsd)}</Text>
            </View>
            <Text className="font-inter text-muted">
              Entry at ${entry.open.toLocaleString('en-US', { maximumSignificantDigits: 8 })} per token
              {entry.approximate ? ' · approximate hourly open' : ' · minute open'}
            </Text>
          </View>
          <View className="gap-2 border-t border-line py-2">
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <Text className="font-inter text-base text-muted">Peak since · paper</Text>
              {!peak.isPending && !peak.isError && close ? (
                <Text className="text-2xl font-mediumface text-muted">{dollars.format(close.value)}</Text>
              ) : null}
            </View>
            {peak.isPending ? (
              <Text className="font-inter text-muted">Loading peak…</Text>
            ) : peak.isError ? (
              <>
                <Text className="font-inter text-muted">Couldn’t load peak.</Text>
                <Button variant="secondary" onPress={() => void peak.refetch()}>
                  Retry peak
                </Button>
              </>
            ) : close ? (
              <>
                <Text className="font-inter text-muted">
                  {timestamp(close.timestamp)} · {peak.data?.timeframe} candle close
                </Text>
              </>
            ) : (
              <Text className="font-inter text-muted">No completed candles since the tip.</Text>
            )}
          </View>
          <View className="gap-2 border-t border-line pt-3">
            <Text className="font-inter text-white">
              24h after tip ·{' '}
              {now < target
                ? 'pending'
                : price24h.isPending
                  ? 'loading…'
                  : after24h === undefined
                    ? 'unavailable'
                    : percentage.format(after24h)}
              {after24h !== undefined && price24h.data?.approximate ? ' · approximate' : ''}
            </Text>
            {after24h !== undefined ? <Text className="font-inter text-muted">{timestamp(target)}</Text> : null}
            {price24h.isError ? (
              <Button variant="secondary" onPress={() => void price24h.refetch()}>
                Retry 24h return
              </Button>
            ) : null}
          </View>
          <Text className="font-inter text-muted">Entry ignores fees and price impact.</Text>
        </>
      )}
      <CoinGeckoAttribution />
      {entry ? (
        <TipSign
          draft={{
            token: { address: token.address, symbol: token.symbol, decimals: token.decimals },
            nickname,
            tipTime: tipTime.toISOString(),
            sizeUsd,
            entry,
            quote: quote.isError ? undefined : quote.data,
          }}
          saved={saved}
        />
      ) : null}
    </View>
  )
}
