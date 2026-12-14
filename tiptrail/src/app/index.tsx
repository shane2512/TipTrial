import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import { Button } from 'heroui-native/button'
import { Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { TipAddressField } from '@/features/tips/tip-address-field'
import { useTipHistory } from '@/features/tips/tip-history'
import { TipList } from '@/features/tips/tip-list'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'

export default function Welcome() {
  const { account, connect } = useMobileWallet()
  const [tips] = useTipHistory()
  const router = useRouter()

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#090b0c' }}>
      <ShellUiPage>
        <View className="gap-6 pt-4">
          <View className="flex-row items-center gap-3">
            <View className="h-10 w-10 items-center justify-center rounded-2xl bg-[#a5e9b5]">
              <Ionicons name="trending-up" size={22} color="#112017" />
            </View>
            <Text className="text-lg font-semibold tracking-tight text-white">TipTrail</Text>
          </View>
          <View className="gap-3">
            <Text className="text-sm font-semibold tracking-widest text-[#a5e9b5]">THE STORY BEHIND THE TIP</Text>
            <Text className="text-4xl font-semibold leading-[46px] tracking-tight text-white">He said it did 5x.</Text>
            <Text className="text-xl leading-7 text-neutral-300">What would you have now?</Text>
          </View>
        </View>
        <View className="gap-3 rounded-3xl border border-[#29332d] bg-[#121714] p-5">
          <Text className="text-lg font-semibold text-white">Explore a tip</Text>
          <Text className="text-sm leading-5 text-neutral-300">Paste a token address or a message from your chat.</Text>
          <TipAddressField
            onFound={(mints) => router.push({ pathname: '/confirm', params: { mints: mints.join(',') } })}
          />
        </View>
        {account ? (
          <View className="gap-1 rounded-2xl border border-[#29332d] bg-[#121714] p-4">
            <Text className="text-sm font-semibold text-[#a5e9b5]">WALLET CONNECTED</Text>
            <Text selectable className="text-neutral-300">
              {`${account.address.slice(0, 6)}...${account.address.slice(-6)}`}
            </Text>
          </View>
        ) : (
          <WalletUiConnectButton connect={connect} size="lg">
            Connect wallet
          </WalletUiConnectButton>
        )}
        <View className="gap-1">
          <Text className="text-xl font-semibold text-white">Recent tips</Text>
          <Text className="text-sm text-neutral-300">Your history stays on this device.</Text>
        </View>
        <TipList tips={tips?.slice(0, 3) ?? []} />
        {tips?.length ? (
          <Button variant="secondary" onPress={() => router.push('/history')}>
            View history
          </Button>
        ) : null}
        <Button variant="secondary" onPress={() => router.push('/senders')}>
          Senders
        </Button>
      </ShellUiPage>
    </SafeAreaView>
  )
}
