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
          className="gap-2 rounded-3xl border border-[#29332d] bg-[#151a17] p-5"
          onPress={() => router.push({ pathname: '/tip', params: { id: tip.id } })}
        >
          <Text className="text-lg font-semibold text-white">
            {tip.token.symbol}
            {tip.nickname ? ` · from ${tip.nickname}` : ''}
          </Text>
          <Text className="text-neutral-300">
            {new Date(tip.tipTime).toLocaleDateString()} · {tip.signed ? 'Signed ✓' : 'Unsigned'}
          </Text>
          {tip.quote ? (
            <Text className="text-neutral-300">
              {formatUsdc(tip.quote.outAmount)} USDC · quote at save · {new Date(tip.quote.quotedAt).toLocaleString()}
            </Text>
          ) : null}
        </Pressable>
      ))}
      <CoinGeckoAttribution />
    </View>
  ) : (
    <Text className="text-neutral-300">Share a token tip from any chat to TipTrail, or paste an address.</Text>
  )
}
