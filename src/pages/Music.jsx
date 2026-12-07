import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, Play, Pause, Check, Plus, Trash2, ExternalLink, Copy, ArrowUp, ArrowDown, FolderOpen, ListMusic, Circle, CheckCircle2, SkipBack, SkipForward, X, Loader2 } from 'lucide-react'
import { useStore } from '../store.jsx'
import { useUi } from '../ui.jsx'
import { insertAt } from '../plan.js'
import { SLOTS, CORE_SLOTS, SONGS, SUGGEST, FOLDER_LABEL, DRIVE_FOLDER, songById, slotSongs, togglePick, movePick, embedUrl, openUrl, ytSearch, parseSongUrl, playlistText, audioUrl, playlistQueue, fmtTime, DRIVE_KEY } from '../music.js'

// Nhạc cưới: nghe thử bài trong thư mục Drive ngay trong trang, chốt bài cho từng mục của chương trình,
// thêm bài khác (link Drive / YouTube), sao chép playlist gửi MC / DJ.
// Lưu trong kế hoạch: musicPicks (bài đã chốt theo mục), musicSongs (bài tự thêm). Có trong bản sao lưu.
// Phát: bài có audioUrl (Drive khi có VITE_DRIVE_KEY, link .mp3…) phát bằng một <audio> chung + thanh phát nổi;
// bài khác (YouTube, Drive khi chưa có key) mở iframe ngay dưới dòng bài.

// Trình phát iframe dự phòng.
function Player({ song }) {
  const src = embedUrl(song)
  if (!src) {
    const url = openUrl(song)
    return <p className="muted" style={{ fontSize: 14, margin: '4px 0 10px' }}>{url ? <>Link này không phát trong trang được. <a href={url} target="_blank" rel="noreferrer">Mở link</a></> : 'Bài này chưa có link nghe được.'}</p>
  }
  const yt = src.includes('youtube')
  return (
    <iframe
      title={'Nghe ' + song.title} src={src} loading="lazy" allow="autoplay; encrypted-media" data-testid="music-player"
      style={{ width: '100%', border: 0, borderRadius: 10, background: 'var(--surface-2)', margin: '4px 0 10px', ...(yt ? { aspectRatio: '16 / 9' } : { height: 96 }) }}
    />
  )
}

// Danh sách dài chỉ hiện LIMIT bài đầu, bấm "Xem thêm" để hiện hết.
const LIMIT = 8
const MoreBtn = ({ n, onClick }) => <button type="button" className="btn sm secondary" style={{ marginTop: 8 }} onClick={onClick}><ChevronDown size={16} aria-hidden="true" /> Xem thêm {n} bài</button>

// state: '' | 'playing' | 'paused' | 'loading' | 'frame'
function SongRow({ song, state = '', onPlay, picked, onPick, onDelete, extra }) {
  const on = state === 'playing' || state === 'frame' || state === 'loading'
  return (
    <div>
      <div className={'row' + (state ? ' song-now' : '')} style={{ alignItems: 'flex-start' }}>
        <button className={'iconbtn' + (state ? ' playbtn on' : ' playbtn')} aria-label={(on ? 'Dừng ' : 'Nghe ') + song.title} aria-pressed={on} aria-busy={state === 'loading'} onClick={onPlay}>
          {state === 'loading' ? <Loader2 size={18} aria-hidden="true" className="spin" /> : on ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </button>
        <span className="grow" style={{ paddingTop: 10, overflowWrap: 'anywhere' }}>
          {song.title}
          <small style={{ display: 'block' }}>
            {song.folder ? FOLDER_LABEL[song.folder] : 'Hai bạn thêm'}
            {song.note && <> · {song.note}</>}
          </small>
        </span>
        {extra}
        {onDelete && <button className="iconbtn danger" aria-label={'Xoá ' + song.title} onClick={onDelete}><Trash2 size={18} aria-hidden="true" /></button>}
        {onPick && (
          <button className={'chip2' + (picked ? ' on' : '')} aria-pressed={picked} aria-label={(picked ? 'Bỏ chọn ' : 'Chọn ') + song.title} onClick={onPick} style={{ flex: 'none' }}>
            {picked ? <><Check size={16} aria-hidden="true" />&nbsp;Đã chọn</> : 'Chọn'}
          </button>
        )}
      </div>
      {state === 'frame' && <Player song={song} />}
    </div>
  )
}

function MiniPlayer({ cur, st, slotTitle, onToggle, onPrev, onNext, onSeek, onClose }) {
  const hasNext = cur.i < cur.queue.length - 1
  return (
    <div className="miniplayer" role="region" aria-label="Trình phát nhạc" data-testid="music-miniplayer">
      <div className="mp-row">
        <span className="grow mp-title">
          <b>{cur.song.title}</b>
          <small>{slotTitle}{cur.queue.length > 1 && <> · {cur.i + 1}/{cur.queue.length}</>}</small>
        </span>
        <button className="iconbtn" aria-label="Bài trước" onClick={onPrev} disabled={cur.i === 0 && st.t < 3}><SkipBack size={18} aria-hidden="true" /></button>
        <button className="iconbtn mp-play" aria-label={st.playing ? 'Tạm dừng' : 'Phát'} aria-busy={st.loading} onClick={onToggle}>
          {st.loading ? <Loader2 size={22} aria-hidden="true" className="spin" /> : st.playing ? <Pause size={22} aria-hidden="true" /> : <Play size={22} aria-hidden="true" />}
        </button>
        <button className="iconbtn" aria-label="Bài sau" onClick={onNext} disabled={!hasNext}><SkipForward size={18} aria-hidden="true" /></button>
        <button className="iconbtn" aria-label="Đóng trình phát" onClick={onClose}><X size={18} aria-hidden="true" /></button>
      </div>
      <div className="mp-seek">
        <span>{fmtTime(st.t)}</span>
        <input type="range" min={0} max={st.d || 0} step={0.5} value={Math.min(st.t, st.d || 0)} disabled={!st.d} onChange={(e) => onSeek(Number(e.target.value))}
          aria-label="Tua bài" aria-valuetext={fmtTime(st.t) + ' trên ' + fmtTime(st.d)} style={{ '--p': st.d ? (st.t / st.d) * 100 + '%' : '0%' }} />
        <span>{fmtTime(st.d)}</span>
      </div>
    </div>
  )
}

export default function Music() {
  const { s, set } = useStore()
  const { toast } = useUi()
  const picks = s.musicPicks && typeof s.musicPicks === 'object' && !Array.isArray(s.musicPicks) ? s.musicPicks : {}
  const mine = Array.isArray(s.musicSongs) ? s.musicSongs : []
  const [open, setOpen] = useState('')
  const [more, setMore] = useState({}) // mục / kho đã bấm "Xem thêm"
  // Bài đang phát: { key: "<nơi>:<id>", song, slot, queue: [{ key, song, slot }], i, mode: 'audio' | 'frame' }
  const [cur, setCur] = useState(null)
  const [st, setSt] = useState({ playing: false, loading: false, t: 0, d: 0 })
  const audio = useRef(null)
  const curRef = useRef(null)
  const setNow = (v) => { curRef.current = v; setCur(v) }
  const [form, setForm] = useState({ title: '', url: '' })
  const [backupSlot, setBackupSlot] = useState({})
  const [showText, setShowText] = useState(false)

  const P = (p) => (p.musicPicks && typeof p.musicPicks === 'object' && !Array.isArray(p.musicPicks) ? p.musicPicks : {})
  const M = (p) => (Array.isArray(p.musicSongs) ? p.musicSongs : [])
  const pick = (slot, id) => set((p) => ({ musicPicks: togglePick(P(p), slot, id) }))
  const move = (slot, id, dir) => set((p) => ({ musicPicks: movePick(P(p), slot, id, dir) }))

  const start = (queue, i) => {
    const it = queue[i]; const a = audio.current
    if (!it || !a) return
    const src = audioUrl(it.song)
    if (src) {
      setNow({ ...it, queue, i, mode: 'audio' })
      setSt({ playing: false, loading: true, t: 0, d: 0 })
      a.src = src
      a.play().catch(() => setSt((x) => ({ ...x, loading: false, playing: false })))
    } else {
      a.pause(); a.removeAttribute('src'); a.load()
      setNow({ ...it, queue, i, mode: 'frame' })
    }
  }
  const toggleAudio = () => {
    const a = audio.current
    if (!a) return
    if (a.paused) a.play().catch(() => {}); else a.pause()
  }
  // Bấm nút phát của một dòng: cùng bài thì dừng / phát tiếp, bài khác thì phát bài đó với hàng đợi của danh sách chứa nó.
  const playAt = (queue, i) => {
    const c = curRef.current
    if (c && c.key === queue[i].key) { if (c.mode === 'frame') setNow(null); else toggleAudio(); return }
    start(queue, i)
  }
  const next = () => { const c = curRef.current; if (c && c.i < c.queue.length - 1) start(c.queue, c.i + 1); else setSt((x) => ({ ...x, playing: false })) }
  const prev = () => { const c = curRef.current; const a = audio.current; if (!c) return; if (a.currentTime > 3 || c.i === 0) a.currentTime = 0; else start(c.queue, c.i - 1) }
  const close = () => { const a = audio.current; if (a) { a.pause(); a.removeAttribute('src'); a.load() } setNow(null) }
  const rowState = (key) => {
    if (!cur || cur.key !== key) return ''
    if (cur.mode === 'frame') return 'frame'
    return st.loading ? 'loading' : st.playing ? 'playing' : 'paused'
  }
  // Danh sách bài -> hàng đợi; props cho SongRow ở vị trí i.
  const mkQueue = (ctx, slot, songs) => songs.map((song) => ({ key: ctx + ':' + song.id, song, slot }))
  const rowPlay = (q, i) => ({ state: rowState(q[i].key), onPlay: () => playAt(q, i) })

  // Điều khiển trên màn hình khoá / tai nghe.
  useEffect(() => {
    const ms = typeof navigator !== 'undefined' && navigator.mediaSession
    if (!ms || !cur || cur.mode !== 'audio') return
    try {
      if (typeof window.MediaMetadata === 'function') ms.metadata = new window.MediaMetadata({ title: cur.song.title, artist: SLOTS.find((x) => x.id === cur.slot)?.title || 'Nhạc cưới', album: 'Nhạc cưới' })
      ms.setActionHandler('play', toggleAudio); ms.setActionHandler('pause', toggleAudio)
      ms.setActionHandler('previoustrack', prev); ms.setActionHandler('nexttrack', next)
    } catch { /* trình duyệt không hỗ trợ một số action */ }
  }, [cur]) // eslint-disable-line react-hooks/exhaustive-deps
  const picked = (slot, id) => Array.isArray(picks[slot]) && picks[slot].includes(id)
  const picked2 = (pk, slot, id) => Array.isArray(pk[slot]) && pk[slot].includes(id)
  const doneSlots = CORE_SLOTS.filter((x) => Array.isArray(picks[x.id]) && picks[x.id].some((id) => songById(id, mine))).length

  const addSong = (slot, title, url) => {
    const t = title.trim(); const u = url.trim()
    if (!t) return false
    if (u && !parseSongUrl(u)) { toast('Link cần bắt đầu bằng http:// hoặc https://'); return false }
    const song = { id: 'ms-' + Date.now(), slot, title: t, url: u || ytSearch(t) }
    set((p) => ({ musicSongs: [...M(p), song] }))
    toast('Đã thêm “' + t + '”')
    return true
  }
  const delSong = (x) => {
    const i = mine.findIndex((y) => y.id === x.id)
    if (i < 0) return
    const was = Object.keys(picks).filter((k) => Array.isArray(picks[k]) && picks[k].includes(x.id))
    set((p) => {
      const np = {}
      for (const [k, v] of Object.entries(P(p))) np[k] = Array.isArray(v) ? v.filter((id) => id !== x.id) : v
      return { musicSongs: M(p).filter((y) => y.id !== x.id), musicPicks: np }
    })
    toast('Đã xoá “' + x.title + '”', { action: { label: 'Hoàn tác', run: () => set((p) => (M(p).some((y) => y.id === x.id) ? {} : { musicSongs: insertAt(M(p), i, x), musicPicks: was.reduce((acc, k) => (picked2(acc, k, x.id) ? acc : togglePick(acc, k, x.id)), P(p)) })) } })
  }
  const copy = async () => {
    const text = playlistText(picks, mine)
    try { await navigator.clipboard.writeText(text); toast('Đã sao chép playlist') } catch { setShowText(true) }
  }

  const backup = SONGS.filter((x) => x.folder === 'backup')
  const backupQ = mkQueue('bk', null, backup)
  const plQ = playlistQueue(picks, mine).map((x) => ({ ...x, key: 'pl:' + x.slot + ':' + x.song.id }))
  const canStream = plQ.some((x) => audioUrl(x.song))
  const chosenOf = (id) => (Array.isArray(picks[id]) ? picks[id] : []).map((x) => songById(x, mine)).filter(Boolean)
  const openSlot = (id) => { setOpen(id); setForm({ title: '', url: '' }) }
  const jump = (id) => {
    openSlot(id)
    requestAnimationFrame(() => document.getElementById('card-' + id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }
  const menuItem = (sl) => {
    const n = SLOTS.indexOf(sl) + 1
    const ch = chosenOf(sl.id)
    return (
      <button type="button" key={sl.id} className="row" onClick={() => jump(sl.id)} aria-label={n + '. ' + sl.title + (ch.length ? ', đã chọn ' + ch.length + ' bài' : ', chưa chọn')}
        style={{ width: '100%', textAlign: 'left', background: 'none', border: 0, color: 'inherit', font: 'inherit', cursor: 'pointer', alignItems: 'flex-start' }}>
        {ch.length ? <CheckCircle2 size={20} aria-hidden="true" style={{ color: 'var(--ok)', flex: 'none', marginTop: 2 }} /> : <Circle size={20} aria-hidden="true" className="muted" style={{ flex: 'none', marginTop: 2 }} />}
        <span className="grow" style={{ overflowWrap: 'anywhere' }}>
          <b>{n}. {sl.title}</b>
          <small style={{ display: 'block' }} className={ch.length ? '' : 'muted'}>{ch.length ? ch.map((x, i) => (ch.length > 1 ? i + 1 + ') ' : '') + x.title).join(' · ') : 'Chưa chọn bài'}</small>
        </span>
      </button>
    )
  }

  return (
    <div className="page">
      <h1 className="ptitle">Nhạc cưới</h1>
      <div className="card">
        <p>Nghe thử ngay trong trang, chọn bài cho từng mục theo thứ tự chương trình tiệc, rồi sao chép playlist gửi MC hoặc DJ.</p>
        <p style={{ margin: '12px 0 6px', fontWeight: 600 }}>Đã chốt nhạc <span style={{ float: 'right' }}>{doneSlots}/{CORE_SLOTS.length} mục chính</span></p>
        <div className="bar" role="progressbar" aria-label="Tiến độ chọn nhạc" aria-valuenow={doneSlots} aria-valuemin={0} aria-valuemax={CORE_SLOTS.length}><i style={{ width: (doneSlots / CORE_SLOTS.length) * 100 + '%' }} /></div>
        <div className="chips" style={{ marginTop: 12 }}>
          {canStream && <button className="btn sm" onClick={() => start(plQ, 0)}><Play size={16} aria-hidden="true" /> Phát cả playlist</button>}
          <button className={'btn sm' + (canStream ? ' secondary' : '')} onClick={copy}><Copy size={16} aria-hidden="true" /> Sao chép playlist</button>
          <a className="btn sm secondary" href={DRIVE_FOLDER} target="_blank" rel="noreferrer"><FolderOpen size={16} aria-hidden="true" /> Mở thư mục Drive</a>
        </div>
        {showText && <label className="field" style={{ marginTop: 12 }}>Không sao chép tự động được, hãy chọn và sao chép đoạn dưới<textarea readOnly rows={10} value={playlistText(picks, mine)} onFocus={(e) => e.target.select()} /></label>}
        <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>{DRIVE_KEY
          ? 'Nhạc phát thẳng từ Google Drive (cần mạng, thư mục vẫn chia sẻ bằng link). Phát cả playlist sẽ tự chuyển bài theo thứ tự chương trình.'
          : 'Trình phát dùng bản xem trước của Google Drive, cần mạng và thư mục vẫn đang chia sẻ bằng link.'}</p>
      </div>

      <nav className="card" aria-label="Menu playlist" data-testid="music-menu">
        <h3 style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'flex-start' }}><ListMusic size={20} aria-hidden="true" /> Menu playlist</h3>
        <p className="muted" style={{ fontSize: 14, marginBottom: 6 }}>Theo thứ tự chương trình. Chạm một mục để mở và nghe thử.</p>
        {CORE_SLOTS.map(menuItem)}
        <b style={{ display: 'block', margin: '14px 0 2px', fontSize: 14 }}>Gợi ý thêm cho chương trình</b>
        <p className="muted" style={{ fontSize: 13, marginBottom: 4 }}>Các mục tiệc cưới thường có mà danh sách chưa có. Không bắt buộc, chỉ vào playlist khi đã chọn bài.</p>
        {SLOTS.filter((x) => x.extra).map(menuItem)}
      </nav>

      {SLOTS.map((sl, n) => {
        const songs = slotSongs(sl.id, picks, mine)
        const chosen = (Array.isArray(picks[sl.id]) ? picks[sl.id] : []).map((id) => songById(id, mine)).filter(Boolean)
        const shown = new Set(songs.map((x) => x.id))
        const sug = SUGGEST[sl.id] || { drive: [], web: [] }
        const sugDrive = sug.drive.filter((id) => !shown.has(id)).map((id) => songById(id)).filter(Boolean)
        const q = mkQueue(sl.id, sl.id, songs)
        const sq = mkQueue('sg-' + sl.id, sl.id, sugDrive)
        const isOpen = open === sl.id
        return (
          <div className="card" key={sl.id} id={'card-' + sl.id} data-testid={'music-slot-' + sl.id} style={{ scrollMarginTop: 72 }}>
            <button type="button" className="hd" style={{ display: 'flex', width: '100%', gap: 10, alignItems: 'center', textAlign: 'left' }} aria-expanded={isOpen} aria-controls={'slot-' + sl.id} onClick={() => openSlot(isOpen ? '' : sl.id)}>
              <span className="tag red" aria-hidden="true">{n + 1}</span>
              <span className="grow" style={{ flex: 1 }}>
                <b style={{ display: 'block' }}>{sl.title}{sl.extra && <span className="tag" style={{ marginLeft: 6 }}>Gợi ý</span>}</b>
                <small className="muted">{chosen.length ? 'Đã chọn: ' + chosen.map((x) => x.title).join(', ') : songs.length ? songs.length + ' bài để nghe thử · chưa chọn' : 'Chưa có bài trong Drive · xem gợi ý'}</small>
              </span>
              {chosen.length > 0 && <span className="tag ok">{chosen.length} bài</span>}
              {isOpen ? <ChevronUp size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
            </button>
            <div id={'slot-' + sl.id} hidden={!isOpen} style={{ marginTop: 10 }}>
              <p className="muted" style={{ fontSize: 14 }}>{sl.hint}</p>

              {chosen.length > 1 && (
                <div style={{ margin: '10px 0' }}>
                  <b style={{ fontSize: 14 }}>Thứ tự phát</b>
                  {chosen.map((x, i) => (
                    <div className="row" key={x.id}>
                      <span className="grow">{i + 1}. {x.title}</span>
                      <button className="iconbtn" aria-label={'Đưa lên ' + x.title} disabled={i === 0} onClick={() => move(sl.id, x.id, -1)}><ArrowUp size={18} aria-hidden="true" /></button>
                      <button className="iconbtn" aria-label={'Đưa xuống ' + x.title} disabled={i === chosen.length - 1} onClick={() => move(sl.id, x.id, 1)}><ArrowDown size={18} aria-hidden="true" /></button>
                    </div>
                  ))}
                </div>
              )}

              {(more[sl.id] ? songs : songs.slice(0, LIMIT)).map((x, i) => (
                <SongRow key={x.id} song={x} picked={picked(sl.id, x.id)} {...rowPlay(q, i)} onPick={() => pick(sl.id, x.id)}
                  onDelete={x.folder ? null : (mine.some((y) => y.id === x.id) ? () => delSong(x) : null)} />
              ))}
              {!more[sl.id] && songs.length > LIMIT && <MoreBtn n={songs.length - LIMIT} onClick={() => setMore({ ...more, [sl.id]: true })} />}

              {(sugDrive.length > 0 || sug.web.length > 0) && (
                <div style={{ marginTop: 14 }}>
                  <b style={{ fontSize: 14 }}>Gợi ý thêm</b>
                  {sugDrive.map((x, i) => (
                    <SongRow key={x.id} song={x} picked={picked(sl.id, x.id)} {...rowPlay(sq, i)} onPick={() => pick(sl.id, x.id)} />
                  ))}
                  {sug.web.map((t) => (
                    <div className="row" key={t}>
                      <span className="grow">{t}<small style={{ display: 'block' }}>Chưa có trong Drive</small></span>
                      <a className="iconbtn" href={ytSearch(t)} target="_blank" rel="noreferrer" aria-label={'Tìm trên YouTube ' + t}><ExternalLink size={18} aria-hidden="true" /></a>
                      <button className="chip2" style={{ flex: 'none' }} disabled={mine.some((y) => y.slot === sl.id && y.title === t)} onClick={() => addSong(sl.id, t, '')}>
                        {mine.some((y) => y.slot === sl.id && y.title === t) ? 'Đã thêm' : <><Plus size={16} aria-hidden="true" />&nbsp;Thêm</>}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form style={{ marginTop: 14 }} aria-label={'Thêm bài cho ' + sl.title} onSubmit={(e) => { e.preventDefault(); if (addSong(sl.id, form.title, form.url)) setForm({ title: '', url: '' }) }}>
                <b style={{ fontSize: 14, display: 'block', marginBottom: 8 }}>Thêm bài khác</b>
                <label className="field">Tên bài<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Vd: A Thousand Years" /></label>
                <label className="field">Link (tuỳ chọn)<input type="url" inputMode="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} placeholder="Link Google Drive hoặc YouTube" /><span className="hint">Link Drive / YouTube nghe được ngay trong trang. Bỏ trống thì gắn link tìm trên YouTube.</span></label>
                <button className="btn sm" disabled={!form.title.trim()}><Plus size={16} aria-hidden="true" /> Thêm vào mục này</button>
              </form>
            </div>
          </div>
        )
      })}

      <div className="card">
        <h3>Kho dự phòng (thư mục backup)</h3>
        <p className="muted" style={{ fontSize: 14, marginBottom: 6 }}>Bài chưa xếp mục. Nghe thử rồi chọn mục để thêm vào playlist.</p>
        {(more.bk ? backup : backup.slice(0, LIMIT)).map((x, bi) => {
          const sel = backupSlot[x.id] || ''
          const inSlots = SLOTS.filter((sl) => picked(sl.id, x.id)).map((sl) => SLOTS.indexOf(sl) + 1)
          return (
            <SongRow key={x.id} song={inSlots.length ? { ...x, note: 'Đang dùng ở mục ' + inSlots.join(', ') } : x} {...rowPlay(backupQ, bi)}
              extra={(
                <span style={{ display: 'flex', gap: 6, flex: 'none' }}>
                  <select aria-label={'Mục cho ' + x.title} value={sel} onChange={(e) => setBackupSlot({ ...backupSlot, [x.id]: e.target.value })} style={{ minHeight: 44, maxWidth: 120, borderRadius: 10, border: '1px solid var(--line-ui)', background: 'var(--surface)', color: 'var(--ink)' }}>
                    <option value="">Chọn mục…</option>
                    {SLOTS.map((sl, i) => <option key={sl.id} value={sl.id}>{i + 1}. {sl.title}</option>)}
                  </select>
                  <button className="iconbtn" aria-label={'Thêm ' + x.title + ' vào mục đã chọn'} disabled={!sel || picked(sel, x.id)} onClick={() => { pick(sel, x.id); toast('Đã thêm vào “' + SLOTS.find((y) => y.id === sel).title + '”') }}><Plus size={18} aria-hidden="true" /></button>
                </span>
              )} />
          )
        })}
        {!more.bk && backup.length > LIMIT && <MoreBtn n={backup.length - LIMIT} onClick={() => setMore({ ...more, bk: true })} />}
      </div>
      <audio ref={audio} preload="none" hidden
        onPlaying={() => setSt((x) => ({ ...x, playing: true, loading: false }))}
        onPause={() => setSt((x) => ({ ...x, playing: false }))}
        onWaiting={() => setSt((x) => ({ ...x, loading: true }))}
        onCanPlay={() => setSt((x) => ({ ...x, loading: false }))}
        onLoadedMetadata={(e) => { const v = e.currentTarget.duration || 0; setSt((x) => ({ ...x, d: v })) }}
        onDurationChange={(e) => { const v = e.currentTarget.duration || 0; setSt((x) => ({ ...x, d: v })) }}
        onTimeUpdate={(e) => { const v = e.currentTarget.currentTime || 0; setSt((x) => ({ ...x, t: v })) }}
        onEnded={next}
        onError={() => {
          const c = curRef.current
          if (!c || c.mode !== 'audio' || !audio.current?.getAttribute('src')) return
          // Không phát thẳng được (key sai, file bị chặn…): chuyển sang bản xem trước của Drive cho bài này.
          setSt({ playing: false, loading: false, t: 0, d: 0 })
          setNow({ ...c, mode: 'frame' })
          toast('Không phát thẳng được bài này, đã mở bản xem trước của Drive')
        }} />
      {cur && cur.mode === 'audio' && (
        <MiniPlayer cur={cur} st={st} slotTitle={SLOTS.find((x) => x.id === cur.slot)?.title || 'Kho dự phòng'}
          onToggle={toggleAudio} onPrev={prev} onNext={next} onClose={close}
          onSeek={(v) => { if (audio.current) { audio.current.currentTime = v; setSt((x) => ({ ...x, t: v })) } }} />
      )}
    </div>
  )
}
