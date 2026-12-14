import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import { Button } from 'heroui-native/button'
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

  if (saved?.signed) return <Text className="font-semibold text-[#1c1d1f]">Signed ✓</Text>

  return (
    <View className="gap-2">
      {notice || saved ? (
        <Text className="text-[#1c1d1f]" accessibilityLiveRegion="polite">
          {notice || 'Saved unsigned. Sign later.'}
        </Text>
      ) : null}
      <Text className="text-[#62636b]">You’re signing a record of this tip. No funds move.</Text>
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
          <View className="gap-6 rounded-t-3xl bg-[#f7f6f2] px-6 pb-10 pt-8">
            <View className="self-center rounded-full bg-[#c0c7c3]" style={{ width: 40, height: 4 }} />
            <Text className="text-center text-xl leading-7 text-[#1c1d1f]">
              You’re signing a record of this tip. No funds move.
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
