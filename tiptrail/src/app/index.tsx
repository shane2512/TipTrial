import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import { Button } from 'heroui-native/button'
import { Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ShellUiPageHeader } from '@/features/shell/ui/shell-ui-page-header'
import { TipAddressField } from '@/features/tips/tip-address-field'
import { useTipHistory } from '@/features/tips/tip-history'
import { TipList } from '@/features/tips/tip-list'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'

export default function Welcome() {
  const { account, connect } = useMobileWallet()
  const [tips] = useTipHistory()
  const router = useRouter()

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <ShellUiPage centered={!tips?.length}>
        <ShellUiPageHeader title="TipTrail" description={'He said it did 5x.\nWhat would you have now?'} />
        <TipAddressField
          onFound={(mints) => router.push({ pathname: '/confirm', params: { mints: mints.join(',') } })}
        />
        {account ? (
          <>
            <Text selectable className="text-neutral-300">
              {account.address}
            </Text>
          </>
        ) : (
          <WalletUiConnectButton connect={connect} size="lg">
            Connect wallet
          </WalletUiConnectButton>
        )}
        <Text className="text-lg font-semibold text-white">Recent tips</Text>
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
