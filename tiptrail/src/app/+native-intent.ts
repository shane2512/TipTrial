import { clearSharedPayloads, getSharedPayloads } from 'expo-sharing'
import { extractAddresses } from '../features/tips/extract-addresses'

export function redirectSystemPath({ path }: { path: string; initial: boolean }) {
  if (path !== 'tiptrail://expo-sharing' && path !== 'tiptrail://expo-sharing/') return path
  try {
    const text = getSharedPayloads()
      .filter(({ shareType }) => shareType === 'text' || shareType === 'url')
      .map(({ value }) => value ?? '')
      .join('\n')
    clearSharedPayloads()
    return `/confirm?mints=${extractAddresses(text).join(',')}&received=${Date.now()}`
  } catch {
    return '/confirm'
  }
}
