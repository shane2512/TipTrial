import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { createHash, generateKeyPairSync, sign } from 'node:crypto'
import test from 'node:test'
import { getBase58Decoder } from '@solana/kit'
import { recordMessage, verifiedSignature } from './tip-record.ts'

test('signs the specified UTF-8 record without exposing the nickname', () => {
  const senderHash = createHash('sha256')
    .update('Ravi' + 'test-salt')
    .digest('hex')
  const fields = {
    mint: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
    tipTime: '2026-12-12T12:00:00.000Z',
    savedAt: '2026-12-13T12:00:00.000Z',
    tipPrice: 0.00001,
    sizeUsd: 50,
    senderHash,
  }
  assert.equal(
    recordMessage(fields),
    `TipTrail v1
mint: DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263
tip_time: 2026-12-12T12:00:00.000Z
saved_at: 2026-12-13T12:00:00.000Z
tip_price_usd: 0.00001
size_usd: 50
sender_hash: ${senderHash}`,
  )
})

test('verifies a single MWA signature against the original bytes and signer', async () => {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519')
  const wallet = getBase58Decoder().decode(publicKey.export({ format: 'der', type: 'spki' }).subarray(-32))
  const message = Buffer.from('TipTrail v1')
  const signature = sign(null, message, privateKey)
  assert.equal(await verifiedSignature(wallet, message, signature), signature.toString('base64'))
  await assert.rejects(verifiedSignature(wallet, Buffer.from('TipTrail v2'), signature))
  await assert.rejects(verifiedSignature(wallet, message, signature.subarray(1)))
  const payload = Buffer.concat([message, signature])
  assert.equal(await verifiedSignature(wallet, message, payload), signature.toString('base64'))
  await assert.rejects(verifiedSignature(wallet, message, payload.subarray(0, -1)))
  await assert.rejects(verifiedSignature(wallet, Buffer.from('TipTrail v2'), payload))
  await assert.rejects(verifiedSignature('11111111111111111111111111111111', message, payload))
  payload[payload.length - 1] ^= 1
  await assert.rejects(verifiedSignature(wallet, message, payload))
})
