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
          className="gap-2 rounded-3xl border border-[#e4e2dc] bg-white p-5"
          onPress={() => router.push({ pathname: '/tip', params: { id: tip.id } })}
        >
          <View className="flex-row items-center gap-3">
            <View className="h-12 w-12 items-center justify-center rounded-full border border-[#cbded5] bg-[#e7f0eb]">
              <Text className="text-lg font-semibold text-[#105d4e]">{tip.token.symbol.slice(0, 1).toUpperCase()}</Text>
            </View>
            <View className="flex-1 gap-1">
              <View className="flex-row flex-wrap items-center gap-2">
                <Text className="text-lg font-semibold text-[#1c1d1f]">{tip.token.symbol}</Text>
                <Text className="rounded-full bg-[#e7f0eb] px-2 py-1 text-xs text-[#105d4e]">
                  {tip.signed ? 'Signed ✓' : 'Unsigned'}
                </Text>
              </View>
              <Text className="text-[#62636b]">
                {tip.nickname ? `From ${tip.nickname} · ` : ''}
                {new Date(tip.tipTime).toLocaleDateString()}
              </Text>
            </View>
          </View>
          {tip.quote ? (
            <View className="mt-3 gap-1 border-t border-[#e4e2dc] pt-4">
              <View className="flex-row items-center justify-between">
                <Text className="text-[#62636b]">Quote at save</Text>
                <Text className="text-xl font-semibold text-[#1c1d1f]">{formatUsdc(tip.quote.outAmount)} USDC</Text>
              </View>
              <Text className="text-xs text-[#62636b]">{new Date(tip.quote.quotedAt).toLocaleString()}</Text>
            </View>
          ) : null}
        </Pressable>
      ))}
      <CoinGeckoAttribution />
    </View>
  ) : (
    <Text className="text-[#62636b]">Share a token tip from any chat to TipTrail, or paste an address.</Text>
  )
}
