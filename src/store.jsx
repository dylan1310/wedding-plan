import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { flushStorage, loadState, nativeWriteFailedFlag, onWriteStatus, saveState } from './storage.js'

const Ctx = createContext(null)

export function Provider({ children }) {
  const [first] = useState(loadState) // đọc localStorage đúng một lần
  const [s, setS] = useState(first.state)
  const [lastSaveOk, setLastSaveOk] = useState(first.status !== 'unavailable')
  const [nativeFailed, setNativeFailed] = useState(nativeWriteFailedFlag)
  useEffect(() => onWriteStatus(setNativeFailed), []) // lỗi ghi native đến sau (bất đồng bộ)
  const saveFailed = !lastSaveOk || nativeFailed
  const [notice, setNotice] = useState(first.status === 'ok' ? null : { status: first.status, note: first.note })
  const readOnly = first.status === 'too-new' // không ghi đè dữ liệu của phiên bản mới hơn
  useEffect(() => {
    if (readOnly) return // dữ liệu bản mới hơn: không ghi đè
    setLastSaveOk(saveState(s))
  }, [s, readOnly])
  const set = (patch) => setS((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) }))
  const cur = useRef(s)
  useEffect(() => { cur.current = s }, [s])
  // Ghi có xác nhận: chỉ trả về true khi dữ liệu đã thực sự nằm trong kho (web: localStorage; iOS: đã flush native).
  // Ghi thất bại đồng bộ -> không đổi state (giữ nguyên dữ liệu đã xác nhận trên màn hình và trong kho).
  // patch có thể là hàm (state mới nhất) -> object, giống set().
  const commit = async (patch) => {
    if (readOnly) return false
    const next = { ...cur.current, ...(typeof patch === 'function' ? patch(cur.current) : patch) }
    if (!saveState(next)) return false
    cur.current = next; setS(next)
    return flushStorage()
  }
  return <Ctx.Provider value={{ s, set, commit, saveFailed, notice, dismissNotice: () => setNotice(null) }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
