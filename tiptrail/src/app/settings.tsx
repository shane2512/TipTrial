import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { setStringAsync } from 'expo-clipboard'
import { Button } from '@/features/shell/ui/button'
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
    <SafeAreaView style={{ flex: 1, backgroundColor: '#101010' }}>
      <ShellUiPage>
        <ShellUiPageHeader title="Settings" />
        <View className="gap-4 rounded-3xl border border-line bg-panel p-6">
          <Text className="font-inter text-sm text-muted">{account ? 'Connected wallet' : 'Wallet'}</Text>
          {account ? (
            <>
              <Text selectable className="text-base font-mediumface text-white">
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
        <View className="gap-4 rounded-3xl border border-line bg-panel p-6">
          <Button variant="danger" onPress={confirmDelete}>
            Delete all tips
          </Button>
          <Text className="text-base font-mediumface text-white">About the calculations</Text>
          <Text className="font-inter leading-6 text-muted">
            Paper values use candle prices and ignore fees and price impact. Peak is the highest candle close. The sell
            value is a Jupiter quote, not a guaranteed sale. The saved time comes from your phone.
          </Text>
          <CoinGeckoAttribution />
        </View>
        {notice ? (
          <Text accessibilityLiveRegion="polite" className="font-inter text-muted">
            {notice}
          </Text>
        ) : null}
      </ShellUiPage>
      <BottomNavigation active="settings" />
    </SafeAreaView>
  )
}
