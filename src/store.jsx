import { createContext, useContext, useEffect, useState } from 'react'
import { loadState, nativeWriteFailedFlag, onWriteStatus, saveState } from './storage.js'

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
  return <Ctx.Provider value={{ s, set, saveFailed, notice, dismissNotice: () => setNotice(null) }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
