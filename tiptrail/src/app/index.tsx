import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import { Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ShellUiPageHeader } from '@/features/shell/ui/shell-ui-page-header'
import { TipAddressField } from '@/features/tips/tip-address-field'
import { ToolsFeatureSignMessage } from '@/features/tools/tools-feature-sign-message'
import { WalletUiConnectButton } from '@/features/wallet/ui/wallet-ui-connect-button'

export default function Welcome() {
  const { account, connect, signMessages } = useMobileWallet()
  const router = useRouter()

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#000' }}>
      <ShellUiPage centered>
        <ShellUiPageHeader title="TipTrail" description={'He said it did 5x.\nWhat would you have now?'} />
        <TipAddressField
          onFound={(mints) => router.push({ pathname: '/confirm', params: { mints: mints.join(',') } })}
        />
        {account ? (
          <>
            <Text selectable className="text-neutral-300">
              {account.address}
            </Text>
            <ToolsFeatureSignMessage signMessages={signMessages} />
          </>
        ) : (
          <WalletUiConnectButton connect={connect} size="lg">
            Connect wallet
          </WalletUiConnectButton>
        )}
      </ShellUiPage>
    </SafeAreaView>
  )
}
