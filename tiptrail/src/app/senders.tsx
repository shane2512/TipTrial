import { Matrix } from '@/features/shell/ui/brand'
import { useQuery } from '@tanstack/react-query'
import { Button } from '@/features/shell/ui/button'
import { ActivityIndicator, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { CoinGeckoAttribution } from '@/features/market-data/coingecko-attribution'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { BottomNavigation } from '@/features/shell/ui/bottom-navigation'
import { ShellUiPageHeader } from '@/features/shell/ui/shell-ui-page-header'
import { checkSenders } from '@/features/tips/sender-market-data'
import { groupSenders, median, minimumTips, summarizeQuotes } from '@/features/tips/sender-scores'
import { useTipHistory } from '@/features/tips/tip-history'

const percentage = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2, signDisplay: 'always' })

export default function Senders() {
  const [tips] = useTipHistory()
  const groups = groupSenders(tips ?? [])
  const hasScores = [...groups.values()].some((rows) => rows.length >= minimumTips)
  const scores = useQuery({
    queryKey: ['sender-scores', tips?.map((tip) => tip.id)],
    queryFn: ({ signal }) => checkSenders(groups, signal),
    enabled: hasScores,
    retry: false,
  })

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#101010' }}>
      <ShellUiPage>
        <ShellUiPageHeader title="Senders" description="On this phone only" />
        {groups.size ? null : (
          <View className="gap-5 rounded-3xl bg-panel p-6">
            <Matrix />
            <Text className="font-inter text-xl text-muted">Save a tip with a sender nickname to see it here.</Text>
          </View>
        )}
        {hasScores && scores.isFetching ? (
          <View className="gap-2" accessibilityLiveRegion="polite">
            <ActivityIndicator color="#ff7958" />
            <Text className="font-inter text-center text-muted">Checking returns and sell routes…</Text>
          </View>
        ) : null}
        {Array.from(groups, ([sender, rows]) => {
          const data = scores.data?.get(sender)
          const returns = median(data?.map((tip) => tip.result) ?? [])
          const quotes = summarizeQuotes(data?.map((tip) => tip.quote) ?? [])
          return (
            <View key={sender} className="gap-3 rounded-3xl border border-line bg-panel p-6">
              <Text className="text-2xl font-mediumface text-white">{sender}</Text>
              <Text className="font-inter text-muted">
                {rows.length} {rows.length === 1 ? 'tip' : 'tips'}
              </Text>
              {rows.length < minimumTips ? (
                <Text className="font-inter text-muted">Needs 5 tips to rank</Text>
              ) : data ? (
                <>
                  <Text className="font-inter text-white">
                    Median 24h · {returns === undefined ? 'unavailable' : percentage.format(returns)}
                  </Text>
                  <Text className="font-inter text-white">
                    Sellable · {quotes.checked ? `${quotes.sellable} of ${quotes.checked} checked` : 'unavailable'}
                  </Text>
                  {quotes.unknown ? (
                    <Text className="font-inter text-muted">{quotes.unknown} quote checks unavailable</Text>
                  ) : null}
                  {data.some((tip) => tip.failed) ? (
                    <Text className="font-inter text-muted">Some 24h prices couldn’t be loaded.</Text>
                  ) : null}
                </>
              ) : null}
            </View>
          )
        })}
        {hasScores ? (
          <>
            {scores.isError ? <Text className="font-inter text-white">Couldn’t load sender scores.</Text> : null}
            <Button variant="secondary" isDisabled={scores.isFetching} onPress={() => void scores.refetch()}>
              {scores.isError ? 'Retry' : 'Refresh scores'}
            </Button>
            <CoinGeckoAttribution />
          </>
        ) : null}
      </ShellUiPage>
      <BottomNavigation active="senders" />
    </SafeAreaView>
  )
}
