import { useRouter } from 'expo-router'
import { Button } from 'heroui-native/button'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ShellUiPageHeader } from '@/features/shell/ui/shell-ui-page-header'
import { useTipHistory } from '@/features/tips/tip-history'
import { TipList } from '@/features/tips/tip-list'

export default function History() {
  const [tips] = useTipHistory()
  const router = useRouter()
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f7f6f2' }}>
      <ShellUiPage>
        <Button variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
          Back
        </Button>
        <ShellUiPageHeader title="History" />
        <TipList tips={tips ?? []} />
      </ShellUiPage>
    </SafeAreaView>
  )
}
