import Ionicons from '@expo/vector-icons/Ionicons'
import { Pressable, Text, View } from 'react-native'

export function ScreenHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <View className="min-h-12 flex-row items-center gap-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        onPress={onBack}
        className="h-12 w-12 items-center justify-center rounded-full border border-[#e4e2dc] bg-white"
      >
        <Ionicons name="arrow-back" size={22} color="#1c1d1f" />
      </Pressable>
      <Text accessibilityRole="header" className="flex-1 text-2xl font-semibold text-[#1c1d1f]">
        {title}
      </Text>
    </View>
  )
}
