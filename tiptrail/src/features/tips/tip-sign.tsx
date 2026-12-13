import { useMobileWallet } from '@wallet-ui/react-native-kit'
import { useRouter } from 'expo-router'
import { Button } from 'heroui-native/button'
import { useRef, useState } from 'react'
import { Text, View } from 'react-native'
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

  if (saved?.signed) return <Text className="font-semibold text-white">Signed ✓</Text>

  return (
    <View className="gap-2">
      {notice || saved ? (
        <Text className="text-white" accessibilityLiveRegion="polite">
          {notice || 'Saved unsigned. Sign later.'}
        </Text>
      ) : null}
      <Text className="text-neutral-300">You’re signing a record of this tip. No funds move.</Text>
      <Button isDisabled={busy} onPress={() => void sign()}>
        {busy ? 'Waiting for wallet…' : saved ? 'Sign later' : 'Sign record'}
      </Button>
    </View>
  )
}
