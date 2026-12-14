import { Matrix } from '../shell/ui/brand'
import { useRouter } from 'expo-router'
import { Pressable, Text, View } from 'react-native'
import { CoinGeckoAttribution } from '../market-data/coingecko-attribution'
import { formatUsdc } from './tip-calculations'
import type { SavedTip } from './tip-history'

export function TipList({ tips }: { tips: SavedTip[] }) {
  const router = useRouter()
  return tips.length ? (
    <View className="gap-3">
      {tips.map((tip) => (
        <Pressable
          key={tip.id}
          accessibilityRole="button"
          className="gap-2 rounded-3xl border border-line bg-panel p-5"
          onPress={() => router.push({ pathname: '/tip', params: { id: tip.id } })}
        >
          <View className="flex-row items-center gap-3">
            <View className="h-12 w-12 items-center justify-center rounded-full border border-line bg-ink">
              <Text className="text-lg font-mediumface text-flame">{tip.token.symbol.slice(0, 1).toUpperCase()}</Text>
            </View>
            <View className="flex-1 gap-1">
              <View className="flex-row flex-wrap items-center gap-2">
                <Text className="text-lg font-mediumface text-white">{tip.token.symbol}</Text>
                <Text className="font-inter rounded-full bg-ink px-2 py-1 text-xs text-flame">
                  {tip.signed ? 'Signed ✓' : 'Unsigned'}
                </Text>
              </View>
              <Text className="font-inter text-muted">
                {tip.nickname ? `From ${tip.nickname} · ` : ''}
                {new Date(tip.tipTime).toLocaleDateString()}
              </Text>
            </View>
          </View>
          {tip.quote ? (
            <View className="mt-3 gap-1 border-t border-line pt-4">
              <View className="flex-row flex-wrap items-center justify-between gap-1">
                <Text className="font-inter text-muted">Quote at save</Text>
                <Text className="text-xl font-mediumface text-white">{formatUsdc(tip.quote.outAmount)} USDC</Text>
              </View>
              <Text className="font-inter text-xs text-muted">{new Date(tip.quote.quotedAt).toLocaleString()}</Text>
            </View>
          ) : null}
        </Pressable>
      ))}
      <CoinGeckoAttribution />
    </View>
  ) : (
    <View className="flex-row items-center gap-4 rounded-3xl bg-panel p-5">
      <Text className="font-inter flex-1 text-base text-muted">
        Share a token tip from any chat to TipTrail, or paste an address.
      </Text>
      <Matrix compact />
    </View>
  )
}
