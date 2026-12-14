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
    <View className="flex-row border-t border-line bg-ink px-4 py-2">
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
          <View
            className={
              active === item.key
                ? 'h-10 w-10 items-center justify-center rounded-full bg-[#e72e00]'
                : 'h-10 w-10 items-center justify-center rounded-full bg-panel'
            }
          >
            <Ionicons name={item.icon} size={21} color="white" />
          </View>
          <Text
            className={active === item.key ? 'text-xs font-mediumface text-white' : 'text-xs font-inter text-muted'}
          >
            {item.label}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}
