import { createContext, useContext, useEffect, useState } from 'react'
import { loadState, saveState } from './storage.js'

const Ctx = createContext(null)

export function Provider({ children }) {
  const [first] = useState(loadState) // đọc localStorage đúng một lần
  const [s, setS] = useState(first.state)
  const [saveFailed, setSaveFailed] = useState(first.status === 'unavailable')
  const [notice, setNotice] = useState(first.status === 'ok' ? null : { status: first.status, note: first.note })
  const readOnly = first.status === 'too-new' // không ghi đè dữ liệu của phiên bản mới hơn
  useEffect(() => {
    if (readOnly) return // dữ liệu bản mới hơn: không ghi đè
    setSaveFailed(!saveState(s))
  }, [s, readOnly])
  const set = (patch) => setS((p) => ({ ...p, ...(typeof patch === 'function' ? patch(p) : patch) }))
  return <Ctx.Provider value={{ s, set, saveFailed, notice, dismissNotice: () => setNotice(null) }}>{children}</Ctx.Provider>
}
export const useStore = () => useContext(Ctx)
