import { useQuery } from '@tanstack/react-query'
import { useRouter } from 'expo-router'
import { Button } from 'heroui-native/button'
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
  const router = useRouter()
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
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f7f6f2' }}>
      <ShellUiPage>
        <Button variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
          Back
        </Button>
        <ShellUiPageHeader title="Senders" description="On this phone only" />
        {groups.size ? null : <Text className="text-[#62636b]">Save a tip with a sender nickname to see it here.</Text>}
        {hasScores && scores.isFetching ? (
          <View className="gap-2" accessibilityLiveRegion="polite">
            <ActivityIndicator />
            <Text className="text-center text-[#62636b]">Checking returns and sell routes…</Text>
          </View>
        ) : null}
        {Array.from(groups, ([sender, rows]) => {
          const data = scores.data?.get(sender)
          const returns = median(data?.map((tip) => tip.result) ?? [])
          const quotes = summarizeQuotes(data?.map((tip) => tip.quote) ?? [])
          return (
            <View key={sender} className="gap-3 rounded-3xl border border-[#e4e2dc] bg-white p-6">
              <Text className="text-lg font-semibold text-[#1c1d1f]">{sender}</Text>
              <Text className="text-[#62636b]">
                {rows.length} {rows.length === 1 ? 'tip' : 'tips'}
              </Text>
              {rows.length < minimumTips ? (
                <Text className="text-[#62636b]">Needs 5 tips to rank</Text>
              ) : data ? (
                <>
                  <Text className="text-[#1c1d1f]">
                    Median 24h · {returns === undefined ? 'unavailable' : percentage.format(returns)}
                  </Text>
                  <Text className="text-[#1c1d1f]">
                    Sellable · {quotes.checked ? `${quotes.sellable} of ${quotes.checked} checked` : 'unavailable'}
                  </Text>
                  {quotes.unknown ? (
                    <Text className="text-[#62636b]">{quotes.unknown} quote checks unavailable</Text>
                  ) : null}
                  {data.some((tip) => tip.failed) ? (
                    <Text className="text-[#62636b]">Some 24h prices couldn’t be loaded.</Text>
                  ) : null}
                </>
              ) : null}
            </View>
          )
        })}
        {hasScores ? (
          <>
            {scores.isError ? <Text className="text-[#1c1d1f]">Couldn’t load sender scores.</Text> : null}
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
