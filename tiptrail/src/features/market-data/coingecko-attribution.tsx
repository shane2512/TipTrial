import { Linking, Text } from 'react-native'

export function CoinGeckoAttribution() {
  return (
    <Text
      accessibilityRole="link"
      className="text-sm text-neutral-300 underline"
      onPress={() => void Linking.openURL('https://www.coingecko.com/en/api').catch(() => {})}
    >
      Data powered by CoinGecko API
    </Text>
  )
}
