import '../global.css'

import { Stack } from 'expo-router'
import { AppProviders } from '@/features/core/data-access/app-providers'
import { setTheme } from '@/features/shell/data-access/use-theme'

setTheme('light')

export default function Layout() {
  return (
    <AppProviders>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#000' } }} />
    </AppProviders>
  )
}
