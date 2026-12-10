import test from 'node:test'
import assert from 'node:assert/strict'
import { coupleNames, COUPLE } from '../../src/couple.js'

test('coupleNames splits the saved display name, else falls back', () => {
  assert.deepEqual(coupleNames('Minh & Lan'), ['Minh', 'Lan'])
  assert.deepEqual(coupleNames(' Minh  và  Lan '), ['Minh', 'Lan'])
  assert.deepEqual(coupleNames('Minh', 'Lan'), ['Minh', 'Lan'])
  assert.deepEqual(coupleNames('Minh'), ['Minh', ''])
  assert.deepEqual(coupleNames(''), [COUPLE.a, COUPLE.b])
  assert.deepEqual(coupleNames(undefined), [COUPLE.a, COUPLE.b])
})
