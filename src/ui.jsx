// Shared UI primitives: in-app confirm dialog, toast (with optional Undo), empty state, Back.
// Kept deliberately small — no new dependencies, plain React + lucide icons.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { ChevronLeft, X } from 'lucide-react'
import { backFallback } from './nav.js'

const UiCtx = createContext(null)

// Giữ Tab trong hộp thoại và trả focus về chỗ cũ khi đóng (dùng cho Dialog và xem ảnh lớn).
const FOCUSABLE = 'button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'
export function useFocusTrap(ref, { autoFocus = true } = {}) {
  useEffect(() => {
    const prev = document.activeElement
    const box = ref.current
    if (autoFocus) (box?.querySelector('[data-autofocus]') || box?.querySelector(FOCUSABLE))?.focus()
    const onKey = (e) => {
      if (e.key !== 'Tab' || !box) return
      const els = [...box.querySelectorAll(FOCUSABLE)]
      if (!els.length) return
      const a = els[0]; const z = els[els.length - 1]
      if (!box.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? z : a).focus() }
      else if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus() } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('keydown', onKey); if (prev && prev.focus && document.contains(prev)) prev.focus() }
  }, [ref, autoFocus])
}

export function Dialog({ title, children, onClose, actions, sheet = true, labelledBy }) {
  const ref = useRef(null)
  useFocusTrap(ref)
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose?.() } }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])
  const id = labelledBy || 'dlg-title'
  return (
    <div className={'modal' + (sheet ? ' sheet-ok' : '')} onClick={onClose}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby={id} ref={ref} onClick={(e) => e.stopPropagation()}>
        <h2 id={id}>{title}</h2>
        {children}
        {actions && <div className="actions">{actions}</div>}
      </div>
    </div>
  )
}

export function UiProvider({ children }) {
  const [confirmReq, setConfirmReq] = useState(null)
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  const dismiss = useCallback((id) => {
    clearTimeout(timers.current[id]); delete timers.current[id]
    setToasts((t) => t.filter((x) => x.id !== id))
  }, [])
  // toast(message, { action: { label, run }, error, ms })
  const toast = useCallback((message, opt = {}) => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t.slice(-2), { id, message, ...opt }])
    timers.current[id] = setTimeout(() => dismiss(id), opt.ms || (opt.action ? 10000 : 3500))
    return id
  }, [dismiss])
  // confirm({ title, body, confirmLabel, danger }) -> Promise<boolean>
  const confirm = useCallback((opt) => new Promise((resolve) => setConfirmReq({ ...opt, resolve })), [])
  const answer = (v) => { confirmReq?.resolve(v); setConfirmReq(null) }

  return (
    <UiCtx.Provider value={{ toast, confirm, dismiss }}>
      {children}
      {confirmReq && (
        <Dialog title={confirmReq.title} onClose={() => answer(false)} actions={<>
          <button className="btn secondary sm" data-autofocus onClick={() => answer(false)}>{confirmReq.cancelLabel || 'Huỷ'}</button>
          <button className={'btn sm ' + (confirmReq.danger ? 'danger' : '')} onClick={() => answer(true)}>{confirmReq.confirmLabel || 'Đồng ý'}</button>
        </>}>
          {confirmReq.body && <p>{confirmReq.body}</p>}
        </Dialog>
      )}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={'toast' + (t.error ? ' err' : '')}>
            <span>{t.message}</span>
            {t.action && <button onClick={() => { dismiss(t.id); t.action.run() }}>{t.action.label}</button>}
            <button className="x" aria-label="Đóng thông báo" onClick={() => dismiss(t.id)}><X size={16} /></button>
          </div>
        ))}
      </div>
    </UiCtx.Provider>
  )
}

const NOOP = { toast: () => {}, confirm: async () => false, dismiss: () => {} }
export const useUi = () => useContext(UiCtx) || NOOP

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="empty">
      {Icon && <div className="ei"><Icon size={24} aria-hidden="true" /></div>}
      <b>{title}</b>
      {children && <p>{children}</p>}
      {action}
    </div>
  )
}

// Back: history back when this tab navigated here, otherwise a sensible parent route (deep links, cold start).
export function useBack() {
  const nav = useNavigate()
  const { pathname } = useLocation()
  return useCallback(() => {
    const idx = window.history.state && window.history.state.idx
    if (typeof idx === 'number' && idx > 0) nav(-1)
    else nav(backFallback(pathname), { replace: true })
  }, [nav, pathname])
}

export function BackButton({ label = 'Quay lại' }) {
  const back = useBack()
  return <button type="button" className="backbtn" onClick={back} aria-label={label}><ChevronLeft size={22} aria-hidden="true" /><span>Quay lại</span></button>
}
