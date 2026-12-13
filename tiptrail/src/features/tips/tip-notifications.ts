import * as Notifications from 'expo-notifications'
import { AndroidImportance } from 'expo-notifications'
import { Platform } from 'react-native'
import { createMMKV } from 'react-native-mmkv'
import { followUpAt } from './tip-calculations'

const channelId = 'tip-follow-up'
const preferences = createMMKV({ id: 'tiptrail-notifications' })

if (Platform.OS === 'android') {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  })
}

export async function scheduleTipFollowUp(id: string, tipTime: string) {
  if (Platform.OS !== 'android' || followUpAt(tipTime, Date.now()) === undefined) return
  await Notifications.setNotificationChannelAsync(channelId, {
    name: 'Tip follow-ups',
    importance: AndroidImportance.DEFAULT,
  })
  let permission = await Notifications.getPermissionsAsync()
  if (!permission.granted && permission.canAskAgain && !preferences.getBoolean('asked')) {
    preferences.set('asked', true)
    permission = await Notifications.requestPermissionsAsync()
  }
  const date = followUpAt(tipTime, Date.now())
  if (!permission.granted || date === undefined) return
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title: 'Your 24h result is ready' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId },
  })
}

export async function cancelTipFollowUp(id: string) {
  if (Platform.OS !== 'android') return
  await Notifications.cancelScheduledNotificationAsync(id)
}
