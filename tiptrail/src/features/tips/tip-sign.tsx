import { MobileWalletProviderContext, useAuthorization, transact } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import { SlideConfirm } from '@/features/shell/ui/slide-confirm'
import { Button } from '@/features/shell/ui/button'
import { useContext, useRef, useState } from 'react'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { saveTip, useTipHistory, type SavedTip, type TipDraft } from './tip-history'
import { scheduleTipFollowUp } from './tip-notifications'
import { verifiedSignature } from './tip-record'

export function TipSign({ draft, saved }: { draft: TipDraft; saved?: SavedTip }) {
  const { authorizeSession } = useAuthorization(useContext(MobileWalletProviderContext))
  const router = useRouter()
  const insets = useSafeAreaInsets()
  const [, setHistory] = useTipHistory()
  const inFlight = useRef(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [confirming, setConfirming] = useState(false)

  async function sign() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setNotice('')
    try {
      const record = saved ?? saveTip(draft, setHistory)
      const message = new TextEncoder().encode(record.message)
      let failedVerification = false
      try {
        const { signer, payload } = await transact(async (wallet) => {
          const signer = await authorizeSession(wallet)
          const [payload] = await wallet.signMessages({ addresses: [signer.addressBase64], payloads: [message] })
          return { signer, payload }
        })
        failedVerification = true
        const signature = await verifiedSignature(signer.address, message, payload)
        failedVerification = false
        setHistory((rows) =>
          rows?.map((row) => (row.id === record.id ? { ...row, signed: { wallet: signer.address, signature } } : row)),
        )
      } catch {
        setNotice(failedVerification ? 'Couldn’t verify the signature. Saved unsigned.' : 'Saved unsigned. Sign later.')
      }
      if (!saved) {
        await scheduleTipFollowUp(record.id, record.tipTime).catch(() => {})
        router.replace({
          pathname: '/tip',
          params: { id: record.id, verification: failedVerification ? 'failed' : undefined },
        })
      }
    } catch {
      setNotice('Couldn’t save this tip on this device. Try again.')
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  if (saved?.signed)
    return (
      <Text accessibilityLiveRegion="polite" className="font-mediumface text-base text-white">
        Signed ✓
      </Text>
    )

  return (
    <View className="gap-2">
      {notice ? (
        <Text className="font-inter text-white" accessibilityLiveRegion="polite">
          {notice}
        </Text>
      ) : null}
      <Button isDisabled={busy} onPress={() => setConfirming(true)}>
        {busy ? 'Waiting for wallet…' : saved ? 'Sign now' : 'Sign record'}
      </Button>
      <Modal visible={confirming} transparent animationType="slide" onRequestClose={() => setConfirming(false)}>
        <View className="flex-1 justify-end bg-black/50">
          <Pressable
            className="flex-1"
            accessibilityRole="button"
            accessibilityLabel="Close signing confirmation"
            onPress={() => setConfirming(false)}
          />
          <ScrollView
            style={{ flexGrow: 0, maxHeight: '90%' }}
            className="rounded-t-3xl bg-panel"
            contentContainerStyle={{
              gap: 16,
              paddingHorizontal: 24,
              paddingTop: 24,
              paddingBottom: insets.bottom + 18,
            }}
          >
            <Text className="font-inter text-3xl tracking-tight text-white">
              You’re signing a record of this tip. <Text className="font-inter text-muted">No funds move.</Text>
            </Text>
            <SlideConfirm
              onConfirm={() => {
                setConfirming(false)
                void sign()
              }}
            />
            <Button variant="secondary" onPress={() => setConfirming(false)}>
              Cancel
            </Button>
          </ScrollView>
        </View>
      </Modal>
    </View>
  )
}
