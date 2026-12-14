import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { setStringAsync } from 'expo-clipboard'
import { Button } from 'heroui-native/button'
import { useState } from 'react'
import { Alert, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { CoinGeckoAttribution } from '@/features/market-data/coingecko-attribution'
import { BottomNavigation } from '@/features/shell/ui/bottom-navigation'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ShellUiPageHeader } from '@/features/shell/ui/shell-ui-page-header'
import { useTipHistory } from '@/features/tips/tip-history'
import { cancelTipFollowUp } from '@/features/tips/tip-notifications'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'

export default function Settings() {
  const { account, connect, disconnect } = useMobileWallet()
  const [tips, setTips] = useTipHistory()
  const [notice, setNotice] = useState('')

  function confirmDelete() {
    Alert.alert('Delete all tips?', 'This removes your tip history from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete all tips',
        style: 'destructive',
        onPress: () => {
          void (async () => {
            try {
              await Promise.all((tips ?? []).map((tip) => cancelTipFollowUp(tip.id)))
              setTips([])
              setNotice('Tip history deleted.')
            } catch {
              setNotice('Could not delete tip history. Try again.')
            }
          })()
        },
      },
    ])
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f7f6f2' }}>
      <ShellUiPage>
        <ShellUiPageHeader title="Settings" />
        <View className="gap-4 rounded-3xl border border-[#e4e2dc] bg-white p-6">
          <Text className="text-sm text-[#62636b]">Connected wallet</Text>
          {account ? (
            <>
              <Text selectable className="text-base font-semibold text-[#1c1d1f]">
                {account.address}
              </Text>
              <Button
                variant="secondary"
                onPress={() =>
                  void setStringAsync(account.address)
                    .then(() => setNotice('Wallet address copied.'))
                    .catch(() => setNotice('Could not copy address.'))
                }
              >
                Copy address
              </Button>
              <Button
                variant="secondary"
                onPress={() => void disconnect().catch(() => setNotice('Could not disconnect wallet.'))}
              >
                Disconnect
              </Button>
            </>
          ) : (
            <WalletUiConnectButton connect={connect}>Connect wallet</WalletUiConnectButton>
          )}
        </View>
        <View className="gap-4 rounded-3xl border border-[#e4e2dc] bg-white p-6">
          <Button variant="secondary" onPress={confirmDelete}>
            Delete all tips
          </Button>
          <Text className="text-base font-semibold text-[#1c1d1f]">About the calculations</Text>
          <Text className="leading-6 text-[#62636b]">
            Paper values use candle prices and ignore fees and price impact. Peak is the highest candle close. The sell
            value is a Jupiter quote, not a guaranteed sale. The saved time comes from your phone.
          </Text>
          <CoinGeckoAttribution />
        </View>
        {notice ? (
          <Text accessibilityLiveRegion="polite" className="text-[#62636b]">
            {notice}
          </Text>
        ) : null}
      </ShellUiPage>
      <BottomNavigation active="settings" />
    </SafeAreaView>
  )
}
