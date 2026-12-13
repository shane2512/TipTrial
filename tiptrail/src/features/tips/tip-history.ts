import { createHash, randomBytes, randomUUID } from 'react-native-quick-crypto'
import { createMMKV, useMMKVObject } from 'react-native-mmkv'
import type { SellQuote, TokenData } from '../../../../proxy/contracts'
import type { EntrySize } from './tip-calculations'
import { recordMessage } from './tip-record'

export type TipDraft = {
  token: Pick<TokenData, 'address' | 'symbol' | 'decimals'>
  nickname: string
  tipTime: string
  sizeUsd: EntrySize
  entry: { pool: string; open: number; approximate: boolean }
  quote?: SellQuote
}

export type SavedTip = TipDraft & {
  id: string
  savedAt: string
  message: string
  signed?: { wallet: string; signature: string }
}

const storage = createMMKV({ id: 'tiptrail-history' })
const key = 'tips-v1'

export function useTipHistory() {
  return useMMKVObject<SavedTip[]>(key, storage)
}

export function saveTip(draft: TipDraft, setHistory: ReturnType<typeof useTipHistory>[1]): SavedTip {
  let salt = storage.getString('sender-salt')
  if (!salt) {
    salt = randomBytes(32).toString('hex')
    storage.set('sender-salt', salt)
  }
  const savedAt = new Date().toISOString()
  const record = {
    ...draft,
    id: randomUUID(),
    savedAt,
    message: recordMessage({
      mint: draft.token.address,
      tipTime: draft.tipTime,
      savedAt,
      tipPrice: draft.entry.open,
      sizeUsd: draft.sizeUsd,
      senderHash: createHash('sha256')
        .update(draft.nickname + salt)
        .digest('hex'),
    }),
  }
  setHistory((previous) => [record, ...(previous ?? [])])
  return record
}
