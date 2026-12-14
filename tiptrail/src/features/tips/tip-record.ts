import { address, getBase64Decoder, getPublicKeyFromAddress, verifySignature, type SignatureBytes } from '@solana/kit'

export function recordMessage(fields: {
  mint: string
  tipTime: string
  savedAt: string
  tipPrice: number
  sizeUsd: number
  senderHash: string
}) {
  return [
    'TipTrail v1',
    `mint: ${fields.mint}`,
    `tip_time: ${fields.tipTime}`,
    `saved_at: ${fields.savedAt}`,
    `tip_price_usd: ${fields.tipPrice}`,
    `size_usd: ${fields.sizeUsd}`,
    `sender_hash: ${fields.senderHash}`,
  ].join('\n')
}

export async function verifiedSignature(signer: string, message: Uint8Array, signed: Uint8Array) {
  // Some wallets return a detached signature. Always verify the original record bytes.
  const detached = signed.length === 64
  if (!detached && (signed.length !== message.length + 64 || !message.every((byte, index) => byte === signed[index]))) {
    throw new Error('Wallet returned a different message or an invalid payload.')
  }
  const signature = signed.slice(-64) as SignatureBytes
  const publicKey = await getPublicKeyFromAddress(address(signer))
  if (!(await verifySignature(publicKey, signature, message)))
    throw new Error('Wallet signature could not be verified.')
  return getBase64Decoder().decode(signature)
}
