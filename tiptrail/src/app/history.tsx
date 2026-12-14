import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ScreenHeader } from '@/features/shell/ui/screen-header'
import { useTipHistory } from '@/features/tips/tip-history'
import { TipList } from '@/features/tips/tip-list'

export default function History() {
  const [tips] = useTipHistory()
  const router = useRouter()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#101010' }}>
      <ShellUiPage>
        <ScreenHeader title="History" onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))} />
        <TipList tips={tips ?? []} />
      </ShellUiPage>
    </SafeAreaView>
  )
}
