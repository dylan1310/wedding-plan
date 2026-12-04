// Mỗi nhà cung cấp trong src/content có "Điểm mạnh" hoặc "Cần hỏi kỹ", và có nguồn để đối chiếu.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CONTENT_VENDORS } from '../../src/content/index.js'

const FABRICATED = [/★/, /\d[.,]\d\s*\(\s*\d+/, /·\s*[3-5][.,]\d\b/, /đ\/bàn/, /đ\/cặp/, /lượt đánh giá/i]

test('every content vendor has pros or cons, short and without ratings', () => {
  for (const v of CONTENT_VENDORS) {
    const all = [...(v.pros || []), ...(v.cons || [])]
    assert.ok(all.length > 0, `${v.id} ${v.name} has no pros/cons`)
    for (const t of all) {
      assert.ok(t.length <= 160, `${v.id}: too long: ${t}`)
      for (const re of FABRICATED) assert.doesNotMatch(t, re, `${v.id}: ${t}`)
    }
  }
})

test('Google Maps sources point at google.com/maps', () => {
  for (const v of CONTENT_VENDORS) for (const s of v.src || []) {
    if (s.label.startsWith('Google Maps')) assert.match(s.url, /^https:\/\/www\.google\.com\/maps\//, `${v.id}`)
  }
})
