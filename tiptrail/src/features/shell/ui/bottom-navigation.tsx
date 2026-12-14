import Ionicons from '@expo/vector-icons/Ionicons'
import { useRouter } from 'expo-router'
import { Pressable, Text, View } from 'react-native'

export function BottomNavigation({ active }: { active: 'home' | 'senders' | 'settings' }) {
  const router = useRouter()
  const items = [
    { key: 'home' as const, label: 'Home', icon: 'home-outline' as const, route: '/' as const },
    { key: 'senders' as const, label: 'Senders', icon: 'people-outline' as const, route: '/senders' as const },
    { key: 'settings' as const, label: 'Settings', icon: 'settings-outline' as const, route: '/settings' as const },
  ]
  return (
    <View className="flex-row border-t border-[#e4e2dc] bg-[#f7f6f2] px-4 py-2">
      {items.map((item) => (
        <Pressable
          key={item.key}
          accessibilityRole="tab"
          accessibilityState={{ selected: active === item.key }}
          onPress={() => {
            if (active !== item.key) router.replace(item.route)
          }}
          className="min-h-14 flex-1 items-center justify-center gap-1"
        >
          <Ionicons name={item.icon} size={22} color={active === item.key ? '#105d4e' : '#62636b'} />
          <Text className={active === item.key ? 'text-xs font-semibold text-[#105d4e]' : 'text-xs text-[#62636b]'}>
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}
