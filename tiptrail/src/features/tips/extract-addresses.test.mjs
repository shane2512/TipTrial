import assert from 'node:assert/strict'
import test from 'node:test'
import { extractAddresses } from './extract-addresses.ts'

const bonk = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263'
const wif = 'EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm'

test('extracts unique 32-byte Base58 addresses in order, including addresses inside URL text', () => {
  assert.deepEqual(extractAddresses(`Tip (${bonk}). https://example.invalid/${wif}?mint=${bonk}`), [bonk, wif])
  assert.deepEqual(extractAddresses(`BONK ${bonk}0 X${bonk} ${'1'.repeat(33)} ${'z'.repeat(44)}`), [])
})
