import { setStringAsync } from 'expo-clipboard'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Button } from '@/features/shell/ui/button'
import { useState } from 'react'
import { Alert, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ScreenHeader } from '@/features/shell/ui/screen-header'
import { useTipHistory } from '@/features/tips/tip-history'
import { cancelTipFollowUp } from '@/features/tips/tip-notifications'
import { TipResult } from '@/features/tips/tip-result'

export default function TipDetail() {
  const { id, verification } = useLocalSearchParams<{ id?: string; verification?: string }>()
  const [tips, setTips] = useTipHistory()
  const tip = tips?.find((item) => item.id === id)
  const router = useRouter()
  const [notice, setNotice] = useState('')
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'))

  function confirmDelete() {
    if (!tip) return
    Alert.alert('Delete this tip?', 'This removes the saved record from this device.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          try {
            setTips((rows) => rows?.filter((item) => item.id !== tip.id))
            void cancelTipFollowUp(tip.id).catch(() => {})
            back()
          } catch {
            setNotice('Couldn’t delete this tip. Try again.')
          }
        },
      },
    ])
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#101010' }}>
      <ShellUiPage>
        <ScreenHeader title="Tip detail" onBack={back} />
        {tip ? (
          <>
            {verification === 'failed' && !tip.signed ? (
              <Text className="font-inter text-flame">Couldn’t verify the wallet signature. Try signing again.</Text>
            ) : null}
            <TipResult
              key={tip.id}
              token={{ ...tip.token, pools: [] }}
              nickname={tip.nickname}
              tipTime={new Date(tip.tipTime)}
              sizeUsd={tip.sizeUsd}
              saved={tip}
            />
            <View className="gap-3 rounded-3xl border border-line bg-panel p-5">
              <Text accessibilityRole="header" className="text-base font-mediumface text-white">
                Record details
              </Text>
              <Text className="font-inter text-muted">
                Saved {new Date(tip.savedAt).toLocaleString()} · device time
              </Text>
              <Text selectable className="font-inter text-muted">
                Pool {tip.entry.pool}
              </Text>
              {tip.signed ? (
                <>
                  <Text selectable className="font-inter text-muted">
                    Signed by {tip.signed.wallet}
                  </Text>
                  <Text selectable className="font-inter text-muted">
                    Signature (base64) {tip.signed.signature}
                  </Text>
                  <Button
                    variant="secondary"
                    onPress={() => {
                      const signature = tip.signed?.signature
                      if (signature)
                        void setStringAsync(signature)
                          .then(() => setNotice('Signature copied.'))
                          .catch(() => setNotice('Couldn’t copy the signature.'))
                    }}
                  >
                    Copy signature
                  </Button>
                </>
              ) : null}
              {notice ? (
                <Text className="font-inter text-white" accessibilityLiveRegion="polite">
                  {notice}
                </Text>
              ) : null}
            </View>
            <Button variant="danger" onPress={confirmDelete}>
              Delete
            </Button>
          </>
        ) : (
          <Text className="font-inter text-white">Tip not found on this device.</Text>
        )}
      </ShellUiPage>
    </SafeAreaView>
  )
}
