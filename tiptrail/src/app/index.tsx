import Ionicons from '@expo/vector-icons/Ionicons'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import { Button } from 'heroui-native/button'
import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { BottomNavigation } from '@/features/shell/ui/bottom-navigation'
import { TipAddressField } from '@/features/tips/tip-address-field'
import { useTipHistory } from '@/features/tips/tip-history'
import { TipList } from '@/features/tips/tip-list'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'

export default function Welcome() {
  const { account, connect } = useMobileWallet()
  const [tips] = useTipHistory()
  const [showWelcome, setShowWelcome] = useState(!account && !tips?.length)
  const router = useRouter()

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f7f6f2' }}>
      {showWelcome && !account ? (
        <View className="flex-1 justify-between px-6 pb-8 pt-8">
          <View className="flex-row items-center gap-3">
            <View className="h-3 w-3 rounded-full bg-[#105d4e]" />
            <Text className="text-2xl font-semibold text-[#1c1d1f]">TipTrail</Text>
          </View>
          <View className="gap-5">
            <Text className="text-4xl font-bold leading-[46px] tracking-tight text-[#1c1d1f]">
              He said it did 5x. What would you have now?
            </Text>
            <Text className="text-lg leading-7 text-[#62636b]">
              See the paper peak and a current sell quote for a token tip.
            </Text>
          </View>
          <View className="gap-4">
            <WalletUiConnectButton connect={connect} size="lg">
              Connect wallet
            </WalletUiConnectButton>
            <Button variant="secondary" onPress={() => setShowWelcome(false)}>
              Try without connecting
            </Button>
          </View>
        </View>
      ) : (
        <>
          <ShellUiPage>
            <View className="flex-row items-center justify-between py-2">
              <View className="flex-row items-center gap-3">
                <Ionicons name="ellipse-outline" size={24} color="#105d4e" />
                <Text className="text-2xl font-semibold text-[#1c1d1f]">TipTrail</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Settings"
                onPress={() => router.push('/settings')}
                className="h-12 w-12 items-center justify-center"
              >
                <Ionicons name="settings-outline" size={24} color="#4f5552" />
              </Pressable>
            </View>
            <TipAddressField
              onFound={(mints) => router.push({ pathname: '/confirm', params: { mints: mints.join(',') } })}
            />
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-semibold text-[#1c1d1f]">Recent tips</Text>
              <Text className="text-[#62636b]">{tips?.length ?? 0} tracked</Text>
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
          <BottomNavigation active="home" />
        </>
      )}
    </SafeAreaView>
  )
}
