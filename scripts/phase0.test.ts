import assert from 'node:assert/strict';
import test from 'node:test';
import { candleOpen, isAddress, rawPosition } from './phase0.ts';

test('accepts 32 decoded bytes and rejects links, invalid characters and oversized keys', () => {
  assert.equal(isAddress('So11111111111111111111111111111111111111112'), true);
  assert.equal(isAddress('1'.repeat(32)), true);
  assert.equal(isAddress('1'.repeat(33)), false);
  assert.equal(isAddress('z'.repeat(44)), false);
  assert.equal(isAddress('0'.repeat(32)), false);
  assert.equal(isAddress('https://example.com/So11111111111111111111111111111111111111112'), false);
});

test('requires the candle covering the tip and uses its open', () => {
  const candles = [[7_200, 3, 4, 2, 4, 10], [7_140, 2, 3, 1, 3, 10]];
  assert.equal(candleOpen(candles, 7_259, 60), 3);
  assert.equal(candleOpen(candles, 7_260, 60), undefined);
  assert.equal(candleOpen(candles, 7_260, 3600), 3);
  assert.equal(candleOpen([[7_200, 0]], 7_259, 60), undefined);
});

test('floors the $50 position in raw units without losing integer precision', () => {
  assert.equal(rawPosition(3, 2), 1666n);
  assert.equal(rawPosition(0.00000004, 9), 1_250_000_000_000_000_000n);
  assert.throws(() => rawPosition(51, 0), /raw-unit range/);
  assert.throws(() => rawPosition(0.000000001, 9), /raw-unit range/);
});
