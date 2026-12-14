import { setStringAsync } from 'expo-clipboard'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Button } from 'heroui-native/button'
import { useState } from 'react'
import { Alert, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { ShellUiPage } from '@/features/shell/ui/shell-ui-page'
import { ScreenHeader } from '@/features/shell/ui/screen-header'
import { useTipHistory } from '@/features/tips/tip-history'
import { cancelTipFollowUp } from '@/features/tips/tip-notifications'
import { TipResult } from '@/features/tips/tip-result'

export default function TipDetail() {
  const { id } = useLocalSearchParams<{ id?: string }>()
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
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f7f6f2' }}>
      <ShellUiPage>
        <ScreenHeader title="Tip detail" onBack={back} />
        {tip ? (
          <>
            <TipResult
              key={tip.id}
              token={{ ...tip.token, pools: [] }}
              nickname={tip.nickname}
              tipTime={new Date(tip.tipTime)}
              sizeUsd={tip.sizeUsd}
              saved={tip}
            />
            <View className="gap-3 rounded-2xl border border-[#e4e2dc] bg-white p-5">
              <Text accessibilityRole="header" className="text-base font-semibold text-[#1c1d1f]">
                Record details
              </Text>
              <Text className="text-[#62636b]">Saved {new Date(tip.savedAt).toLocaleString()} · device time</Text>
              <Text selectable className="text-[#62636b]">
                Pool {tip.entry.pool}
              </Text>
              {tip.signed ? (
                <>
                  <Text selectable className="text-[#62636b]">
                    Signed by {tip.signed.wallet}
                  </Text>
                  <Text selectable className="text-[#62636b]">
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
                <Text className="text-[#1c1d1f]" accessibilityLiveRegion="polite">
                  {notice}
                </Text>
              ) : null}
            </View>
            <Button variant="secondary" onPress={confirmDelete}>
              Delete
            </Button>
          </>
        ) : (
          <Text className="text-[#1c1d1f]">Tip not found on this device.</Text>
        )}
      </ShellUiPage>
    </SafeAreaView>
  )
}
