import assert from 'node:assert/strict'
import test from 'node:test'
import { candleOpen, formatUsdc, peakSince, rawPosition, returnAt24h } from './tip-calculations.ts'

test('uses the candle covering the tip and rejects a nearby candle', () => {
  assert.equal(
    candleOpen(
      [
        [120, 5],
        [60, 1],
      ],
      121,
      60,
    ),
    5,
  )
  assert.equal(candleOpen([[60, 1]], 121, 60), undefined)
  assert.equal(candleOpen([[120, NaN]], 121, 60), undefined)
})

test('peak uses completed closes after the tip and timestamps the earliest equal maximum', () => {
  const candle = (start, close) => [start, 1, 999, 1, close, 4]
  const candles = [candle(240, 50), candle(180, 8), candle(120, 8), candle(60, 90)]
  assert.deepEqual(peakSince(candles, 120, 250, 60, 5), { value: 40, timestamp: 180 })
  assert.equal(peakSince(candles, 120, 179, 60, 5), undefined)
})

test('converts positions and USDC without losing raw-unit precision', () => {
  assert.equal(rawPosition(5000, 3, 2), 166666n)
  assert.equal(rawPosition(50, 0.00000004, 9), 1_250_000_000_000_000_000n)
  assert.throws(() => rawPosition(5000, 1e-25, 9), /raw-unit range/)
  assert.throws(() => rawPosition(50, 0, 9), /invalid/)
  assert.equal(formatUsdc('1'), '0.000001')
  assert.equal(formatUsdc('1000000000'), '1,000.00')
  assert.equal(returnAt24h(4, 3), -0.25)
})
