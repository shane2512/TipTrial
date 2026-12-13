import assert from 'node:assert/strict'
import test from 'node:test'
import { groupSenders, median, summarizeQuotes } from './sender-scores.ts'
import { followUpAt } from './tip-calculations.ts'

test('groups tips by exact nickname and leaves unnamed tips out', () => {
  const tips = [{ nickname: 'Ravi' }, { nickname: '' }, { nickname: 'Ravi' }, { nickname: 'Asha' }]
  assert.deepEqual(
    [...groupSenders(tips)],
    [
      ['Ravi', [tips[0], tips[2]]],
      ['Asha', [tips[3]]],
    ],
  )
})

test('median leaves unavailable and pending prices out and handles even and odd samples', () => {
  assert.equal(median([0.75, undefined, -0.25]), 0.25)
  assert.equal(median([0.75, -0.25, 0, undefined]), 0)
  assert.equal(median([undefined, NaN]), undefined)
})

test('sellability uses verified routes and excludes unknown quote results', () => {
  assert.deepEqual(summarizeQuotes(['sellable', 'unknown', 'no_route']), { sellable: 1, checked: 2, unknown: 1 })
  assert.deepEqual(summarizeQuotes(['unknown']), { sellable: 0, checked: 0, unknown: 1 })
})

test('follows up exactly 24 hours after the tip and skips old or invalid timestamps', () => {
  const tip = '2026-12-13T12:00:00.000Z'
  const target = Date.parse('2026-12-14T12:00:00.000Z')
  assert.equal(followUpAt(tip, target - 1), target)
  assert.equal(followUpAt(tip, target), undefined)
  assert.equal(followUpAt('invalid', target), undefined)
})
