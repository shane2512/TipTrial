import { DateTimePickerAndroid } from '@react-native-community/datetimepicker'
import { useQuery } from '@tanstack/react-query'
import { setStringAsync } from 'expo-clipboard'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Button } from 'heroui-native/button'
import { useState } from 'react'
import { ActivityIndicator, Linking, Text, TextInput, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getToken, MarketDataError } from '@/features/market-data/market-data'
import { ShellUiPageHeader } from '@/features/shell/ui/shell-ui-page-header'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { extractAddresses } from '@/features/tips/extract-addresses'
import { TipAddressField } from '@/features/tips/tip-address-field'
import { entrySizes, type EntrySize } from '@/features/tips/tip-calculations'
import { TipResult } from '@/features/tips/tip-result'

export default function ConfirmTip() {
  const { mints, received } = useLocalSearchParams<{ mints?: string; received?: string }>()
  const addresses = typeof mints === 'string' ? extractAddresses(mints) : []
  return <ConfirmScreen key={`${mints ?? ''}/${received ?? ''}`} addresses={addresses} />
}

function ConfirmScreen({ addresses }: { addresses: string[] }) {
  const router = useRouter()
  const [isResult, setIsResult] = useState(false)

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f7f6f2' }}>
      <ShellUiPage>
        <Button
          variant="secondary"
          onPress={() => (isResult ? setIsResult(false) : router.canGoBack() ? router.back() : router.replace('/'))}
        >
          {isResult ? 'Edit tip' : 'Back'}
        </Button>
        <ShellUiPageHeader title={isResult ? 'Tip result' : 'Confirm tip'} />
        <TipForm addresses={addresses} showResult={isResult} onShowResult={() => setIsResult(true)} />
      </ShellUiPage>
    </SafeAreaView>
  )
}

function TipForm({
  addresses,
  showResult,
  onShowResult,
}: {
  addresses: string[]
  showResult: boolean
  onShowResult: () => void
}) {
  const [candidates, setCandidates] = useState(addresses)
  const [mint, setMint] = useState(addresses.length === 1 ? addresses[0] : '')
  const [nickname, setNickname] = useState('')
  const [tipTime, setTipTime] = useState(() => new Date())
  const [sizeUsd, setSizeUsd] = useState<EntrySize>(50)
  const [notice, setNotice] = useState('')
  const token = useQuery({
    queryKey: ['token', mint],
    queryFn: ({ signal }) => getToken(mint, signal),
    enabled: !!mint,
    retry: false,
  })

  function changeTime(mode: 'date' | 'time') {
    DateTimePickerAndroid.open({
      value: tipTime,
      mode,
      maximumDate: mode === 'date' ? new Date() : undefined,
      onValueChange: (_event, selected) => {
        if (selected.getTime() > Date.now()) {
          setNotice('Choose a tip time in the past.')
          return
        }
        setNotice('')
        setTipTime(selected)
      },
    })
  }

  function enterAddresses(next: string[]) {
    setCandidates(next)
    setMint(next.length === 1 ? next[0] : '')
  }

  if (!mint) {
    return candidates.length ? (
      <View className="gap-3">
        <Text className="text-[#1c1d1f]">Choose the token address.</Text>
        {candidates.map((address) => (
          <Button key={address} variant="secondary" onPress={() => setMint(address)}>
            {address}
          </Button>
        ))}
      </View>
    ) : (
      <TipAddressField onFound={enterAddresses} showPrompt />
    )
  }

  if (token.isPending) {
    return (
      <View className="gap-2">
        <ActivityIndicator />
        <Text className="text-center text-[#1c1d1f]">Looking up token…</Text>
      </View>
    )
  }

  if (token.isError) {
    const code = token.error instanceof MarketDataError ? token.error.code : ''
    const message =
      code === 'pool_address'
        ? 'This looks like a pool address. Paste the token address.'
        : code === 'token_not_found'
          ? 'Token not found.'
          : code === 'rate_limited'
            ? 'Too many requests. Try again shortly.'
            : 'Couldn’t look up this token.'
    return (
      <View className="gap-3">
        <Text accessibilityLiveRegion="polite" className="text-[#1c1d1f]">
          {message}
        </Text>
        {code !== 'pool_address' && code !== 'token_not_found' ? (
          <Button onPress={() => void token.refetch()}>Retry</Button>
        ) : null}
        {candidates.length > 1 ? (
          <Button variant="secondary" onPress={() => setMint('')}>
            Choose another address
          </Button>
        ) : null}
        <TipAddressField onFound={enterAddresses} />
      </View>
    )
  }

  if (showResult) return <TipResult token={token.data} nickname={nickname.trim()} tipTime={tipTime} sizeUsd={sizeUsd} />

  return (
    <View className="gap-4">
      <View className="gap-3 rounded-3xl border border-[#e4e2dc] bg-white p-6">
        <Text className="text-sm font-semibold text-[#105d4e]">TOKEN FOUND</Text>
        <Text className="text-2xl font-semibold text-[#1c1d1f]">
          {token.data.name} ({token.data.symbol})
        </Text>
        <Text selectable className="text-[#62636b]">
          {token.data.address}
        </Text>
        <Button
          variant="secondary"
          onPress={() => void setStringAsync(token.data.address).catch(() => setNotice('Couldn’t copy the address.'))}
        >
          Copy address
        </Button>
        <Text
          accessibilityRole="link"
          className="text-sm text-[#62636b] underline"
          onPress={() =>
            void Linking.openURL('https://www.coingecko.com/en/api').catch(() => setNotice('Couldn’t open CoinGecko.'))
          }
        >
          Data powered by CoinGecko API
        </Text>
      </View>
      <>
        <Text className="text-[#1c1d1f]">From</Text>
        <TextInput
          accessibilityLabel="Sender nickname"
          value={nickname}
          onChangeText={setNickname}
          placeholder="Nickname"
          placeholderTextColor="#a3a3a3"
          maxLength={80}
          className="min-h-14 rounded-2xl border border-[#e4e2dc] bg-white px-4 text-[#1c1d1f]"
        />
        <Text className="text-[#1c1d1f]">Received {tipTime.toLocaleString()}</Text>
        <View className="flex-row flex-wrap gap-2">
          <Button variant="secondary" onPress={() => changeTime('date')}>
            Change date
          </Button>
          <Button variant="secondary" onPress={() => changeTime('time')}>
            Change time
          </Button>
        </View>
        <Text className="text-[#1c1d1f]">Size</Text>
        <View className="flex-row flex-wrap gap-2">
          {entrySizes.map((size) => (
            <Button
              key={size}
              accessibilityState={{ selected: size === sizeUsd }}
              variant={size === sizeUsd ? 'primary' : 'secondary'}
              onPress={() => setSizeUsd(size)}
            >
              ${size.toLocaleString('en-US')}
            </Button>
          ))}
        </View>
        <Button onPress={onShowResult}>Show result</Button>
      </>
      {notice ? (
        <Text accessibilityLiveRegion="polite" className="text-[#62636b]">
          {notice}
        </Text>
      ) : null}
    </View>
  )
}
