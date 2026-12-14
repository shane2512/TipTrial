import { Arc, Mark, Wordmark } from '@/features/shell/ui/brand'
import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import { Button } from '@/features/shell/ui/button'
import { useState } from 'react'
import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { BottomNavigation } from '@/features/shell/ui/bottom-navigation'
import { TipAddressField } from '@/features/tips/tip-address-field'
import { useTipHistory } from '@/features/tips/tip-history'
import { TipList } from '@/features/tips/tip-list'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'

let skippedWelcome = false

export default function Welcome() {
  const { account, connect } = useMobileWallet()
  const [tips] = useTipHistory()
  const [showWelcome, setShowWelcome] = useState(!skippedWelcome && !account && !tips?.length)
  const router = useRouter()

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#101010' }}>
      {showWelcome && !account ? (
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'space-between',
            paddingHorizontal: 20,
            paddingVertical: 18,
            gap: 16,
          }}
        >
          <Mark />
          <View className="gap-3">
            <Text className="text-[34px] leading-[37px] tracking-[-1.8px] font-mediumface text-white">
              He said it did 5×.{'\n'}
              <Text className="font-inter text-muted">What would you have now?</Text>
            </Text>
            <Text className="font-inter text-base text-muted">
              See the paper peak and a current sell quote for a token tip.
            </Text>
          </View>
          <Arc />
          <View className="gap-3">
            <WalletUiConnectButton connect={connect}>Connect wallet</WalletUiConnectButton>
            <Button
              variant="secondary"
              onPress={() => {
                skippedWelcome = true
                setShowWelcome(false)
              }}
            >
              Try without connecting
            </Button>
          </View>
          <View className="border-t border-line pt-2">
            <Wordmark />
          </View>
        </ScrollView>
      ) : (
        <>
          <ShellUiPage>
            <View className="flex-row items-center justify-between gap-3">
              <Mark />
              <Pressable
                accessibilityLabel="History"
                accessibilityRole="button"
                onPress={() => router.push('/history')}
                className="h-12 w-12 items-center justify-center rounded-full border border-line bg-panel"
              >
                <Ionicons name="time-outline" size={23} color="white" />
              </Pressable>
            </View>
            <Wordmark />
            <TipAddressField
              onFound={(mints) => router.push({ pathname: '/confirm', params: { mints: mints.join(',') } })}
            />
            <View className="flex-row items-center justify-between">
              <Text className="text-xl font-mediumface text-white">Recent tips</Text>
              <Text className="font-inter text-muted">{tips?.length ?? 0} tracked</Text>
            </View>
            <TipList tips={tips?.slice(0, 3) ?? []} />
          </ShellUiPage>
          <BottomNavigation active="home" />
        </>
      )}
    </SafeAreaView>
  )
}
