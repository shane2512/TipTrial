import '../global.css'

import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import { AppProviders } from '@/features/core/data-access/app-providers'
import { setTheme } from '@/features/shell/data-access/use-theme'

setTheme('dark')

export default function Layout() {
  const [loaded, error] = useFonts({
    Inter: require('../../assets/fonts/Inter_400Regular.ttf'),
    InterMedium: require('../../assets/fonts/Inter_500Medium.ttf'),
  })
  if (!loaded && !error) return null
  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#101010' } }} />
    </AppProviders>
  )
}
