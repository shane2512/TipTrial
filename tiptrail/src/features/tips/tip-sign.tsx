import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import { Button } from '@/features/shell/ui/button'
import { useRef, useState } from 'react'
import { Modal, Pressable, Text, View } from 'react-native'
import { saveTip, useTipHistory, type SavedTip, type TipDraft } from './tip-history'
import { scheduleTipFollowUp } from './tip-notifications'
import { verifiedSignature } from './tip-record'

export function TipSign({ draft, saved }: { draft: TipDraft; saved?: SavedTip }) {
  const { account, connect, signMessages } = useMobileWallet()
  const router = useRouter()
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
      try {
        const signer = account ?? (await connect())
        const message = new TextEncoder().encode(record.message)
        const signature = await verifiedSignature(signer.address, message, await signMessages(message))
        setHistory((rows) =>
          rows?.map((row) => (row.id === record.id ? { ...row, signed: { wallet: signer.address, signature } } : row)),
        )
      } catch {
        setNotice('Saved unsigned. Sign later.')
      }
      if (!saved) {
        await scheduleTipFollowUp(record.id, record.tipTime).catch(() => {})
        router.replace({ pathname: '/tip', params: { id: record.id } })
      }
    } catch {
      setNotice('Couldn’t save this tip on this device. Try again.')
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  if (saved?.signed) return <Text className="font-mediumface text-white">Signed ✓</Text>

  return (
    <View className="gap-2">
      {notice || saved ? (
        <Text className="font-inter text-white" accessibilityLiveRegion="polite">
          {notice || 'Saved unsigned. Sign later.'}
        </Text>
      ) : null}
      <Button isDisabled={busy} onPress={() => setConfirming(true)}>
        {busy ? 'Waiting for wallet…' : saved ? 'Sign later' : 'Sign record'}
      </Button>
      <Modal visible={confirming} transparent animationType="slide" onRequestClose={() => setConfirming(false)}>
        <View className="flex-1 justify-end bg-black/50">
          <Pressable
            className="flex-1"
            accessibilityRole="button"
            accessibilityLabel="Close signing confirmation"
            onPress={() => setConfirming(false)}
          />
          <View className="gap-4 rounded-t-3xl bg-panel px-6 pb-10 pt-8">
            <View className="self-center rounded-full bg-muted" style={{ width: 40, height: 4 }} />
            <Text className="font-inter text-3xl tracking-tight text-white">
              You’re signing a record of this tip. <Text className="font-inter text-muted">No funds move.</Text>
            </Text>
            <Button
              onPress={() => {
                setConfirming(false)
                void sign()
              }}
            >
              Continue to wallet
            </Button>
            <Button variant="secondary" onPress={() => setConfirming(false)}>
              Cancel
            </Button>
          </View>
        </View>
      </Modal>
    </View>
  )
}
