import { Button } from 'heroui-native/button'
import { useState } from 'react'
import { Text, TextInput, View } from 'react-native'
import { extractAddresses } from './extract-addresses'

export function TipAddressField({
  onFound,
  showPrompt = false,
}: {
  onFound: (mints: string[]) => void
  showPrompt?: boolean
}) {
  const [text, setText] = useState('')
  const [missing, setMissing] = useState(showPrompt)

  function submit() {
    const addresses = extractAddresses(text)
    if (addresses.length) {
      setText('')
      onFound(addresses)
    }
    setMissing(!addresses.length)
  }

  return (
    <View className="gap-3">
      <TextInput
        accessibilityLabel="Token address or tip text"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="off"
        className="min-h-16 rounded-2xl border border-[#e4e2dc] bg-white px-5 py-4 text-base text-[#1c1d1f]"
        onChangeText={setText}
        onSubmitEditing={submit}
        placeholder="Paste a token address"
        placeholderTextColor="#85878c"
        returnKeyType="go"
        value={text}
      />
      {missing ? (
        <Text accessibilityLiveRegion="polite" className="text-[#62636b]">
          Paste the token address.
        </Text>
      ) : null}
      <Button onPress={submit}>Find token</Button>
    </View>
  )
}
