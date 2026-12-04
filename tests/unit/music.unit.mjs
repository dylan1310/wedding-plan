// Chạy: node --test tests/unit/music.unit.mjs — catalog và helper nhạc cưới (không React).
import test from 'node:test'
import assert from 'node:assert/strict'
import { SLOTS, CORE_SLOTS, SONGS, SUGGEST, songById, slotSongs, togglePick, movePick, parseSongUrl, embedUrl, openUrl, playlistText } from '../../src/music.js'
import { mergeStateReport } from '../../src/backup.js'
import { backFallback } from '../../src/nav.js'

test('9 program slots in order, recommended extras after them, unique ids', () => {
  assert.equal(CORE_SLOTS.length, 9)
  assert.equal(CORE_SLOTS[0].id, 'don-khach')
  assert.equal(CORE_SLOTS[8].id, 'rot-ruou')
  assert.deepEqual(SLOTS.slice(0, 9), CORE_SLOTS)
  assert.ok(SLOTS.slice(9).length >= 1 && SLOTS.slice(9).every((x) => x.extra))
  assert.equal(new Set(SLOTS.map((x) => x.id)).size, SLOTS.length)
  for (const x of SLOTS.filter((y) => y.extra)) assert.ok(SUGGEST[x.id] && SUGGEST[x.id].drive.length, x.id)
})

test('catalog: unique Drive ids, valid slot, suggestions point at real songs', () => {
  assert.equal(new Set(SONGS.map((x) => x.id)).size, SONGS.length)
  const slots = new Set(SLOTS.map((x) => x.id))
  for (const x of SONGS) {
    assert.match(x.id, /^[\w-]{25,}$/, x.title)
    assert.ok(x.slot === null || slots.has(x.slot), x.title)
    assert.ok(['goc', 'don-khach', 'backup'].includes(x.folder), x.title)
  }
  for (const [k, v] of Object.entries(SUGGEST)) {
    assert.ok(slots.has(k), k)
    for (const id of v.drive) assert.ok(songById(id), id)
  }
})

test('slotSongs: own songs, user songs, and picks from backup', () => {
  const backup = SONGS.find((x) => x.folder === 'backup')
  const mine = [{ id: 'ms-1', slot: 'chu-re', title: 'A', url: 'https://youtu.be/abcdefghijk' }]
  const list = slotSongs('chu-re', { 'chu-re': [backup.id, 'ms-1', 'gone'] }, mine)
  assert.deepEqual(list.map((x) => x.id), ['ms-1', backup.id])
  assert.ok(slotSongs('co-dau').length >= 4)
})

test('togglePick / movePick keep order and do not mutate', () => {
  const p0 = {}
  const p1 = togglePick(p0, 'mc', 'a'); const p2 = togglePick(p1, 'mc', 'b')
  assert.deepEqual(p0, {})
  assert.deepEqual(p2.mc, ['a', 'b'])
  assert.deepEqual(movePick(p2, 'mc', 'b', -1).mc, ['b', 'a'])
  assert.equal(movePick(p2, 'mc', 'a', -1), p2)
  assert.deepEqual(togglePick(p2, 'mc', 'a').mc, ['b'])
  assert.deepEqual(togglePick(null, 'mc', 'x'), { mc: ['x'] })
})

test('parseSongUrl / embedUrl: Drive, YouTube, other, invalid', () => {
  assert.equal(parseSongUrl('https://drive.google.com/file/d/1abcdefghijklmnopqrstuvwxyz/view?usp=sharing').kind, 'drive')
  assert.equal(parseSongUrl('https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz').id, '1abcdefghijklmnopqrstuvwxyz')
  assert.equal(parseSongUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=1').id, 'dQw4w9WgXcQ')
  assert.equal(parseSongUrl('https://youtu.be/dQw4w9WgXcQ').kind, 'youtube')
  assert.equal(parseSongUrl('https://zingmp3.vn/x').kind, 'link')
  assert.equal(parseSongUrl('javascript:alert(1)'), null)
  assert.equal(parseSongUrl(''), null)
  assert.equal(embedUrl({ url: 'https://youtu.be/dQw4w9WgXcQ' }), 'https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ')
  assert.equal(embedUrl({ url: 'https://zingmp3.vn/x' }), null)
  assert.equal(embedUrl(SONGS[0]), `https://drive.google.com/file/d/${SONGS[0].id}/preview`)
  assert.equal(openUrl(SONGS[0]), `https://drive.google.com/file/d/${SONGS[0].id}/view`)
  // url từ tệp sao lưu nhập vào không phải http(s) thì không thành link
  assert.equal(openUrl({ id: 'ms-1', title: 'x', url: 'javascript:alert(1)' }), '')
  assert.equal(openUrl({ id: 'ms-1', title: 'x' }), '')
})

test('playlistText lists every slot with chosen songs and links', () => {
  const t = playlistText({ mc: [SONGS[0].id] }, [])
  assert.match(t, /2\. Nhạc cho MC bắt đầu\n {3}1\) MC dẫn chương trình — https:\/\/drive\.google\.com\/file\/d\//)
  assert.equal((t.match(/\(chưa chọn\)/g) || []).length, 8)
  assert.doesNotMatch(t, /khiêu vũ/)
  const t2 = playlistText({ 'khieu-vu': [SUGGEST['khieu-vu'].drive[0]] }, [])
  assert.match(t2, /12\. Nhạc khiêu vũ/)
})

test('backup merge keeps music picks and user songs from both sides', () => {
  const cur = { musicPicks: { mc: ['a'] }, musicSongs: [{ id: 'ms-1', slot: 'mc', title: 'A', url: 'https://x.y' }] }
  const inc = { musicPicks: { mc: ['b'], 'co-dau': ['c'] }, musicSongs: [{ id: 'ms-2', slot: 'mc', title: 'B', url: 'https://x.y' }] }
  const r = mergeStateReport(cur, inc)
  assert.deepEqual(r.state.musicPicks, { mc: ['a'], 'co-dau': ['c'] })
  assert.deepEqual(r.state.musicSongs.map((x) => x.id), ['ms-1', 'ms-2'])
  assert.equal(r.conflicts.find((c) => c.group === 'musicPicks').keys[0], 'mc')
})

test('Back from /nhac-cuoi goes to Chuẩn bị', () => assert.equal(backFallback('/nhac-cuoi'), '/prep'))
