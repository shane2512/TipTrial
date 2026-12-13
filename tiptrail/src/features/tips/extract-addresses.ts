import { isAddress } from '@solana/kit'

export function extractAddresses(text: string): string[] {
  return [...new Set((text.match(/[A-Za-z0-9]+/g) ?? []).filter(isAddress))]
}
