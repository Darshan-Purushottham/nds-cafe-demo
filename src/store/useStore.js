import { useCallback, useEffect, useRef, useState } from 'react'
import { reduce } from './reducer'
import { createSeed } from '../data'

const KEY = 'nds-cafe-demo-v2'
const loadLocal = () => { try { const s = JSON.parse(localStorage.getItem(KEY)); return s && s.orders ? s : null } catch { return null } }
const saveLocal = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* ignore */ } }

/**
 * Shared live state.
 * - "server" mode: `npm run dev` runs a tiny live API, so phone + laptop + any browser tab stay in sync.
 * - "local" mode (static hosting): falls back to browser storage, which syncs between tabs.
 */
export function useStore() {
  const [state, setState] = useState(() => loadLocal() || createSeed())
  const [mode, setMode] = useState('local')
  const modeRef = useRef('local')

  useEffect(() => {
    let es
    let alive = true
    const onStorage = (e) => { if (e.key === KEY && e.newValue) { try { setState(JSON.parse(e.newValue)) } catch { /* ignore */ } } }

    fetch('/api/state')
      .then((r) => { if (!r.ok) throw new Error('no api'); return r.json() })
      .then((s) => {
        if (!alive || !s.orders) throw new Error('no api')
        modeRef.current = 'server'; setMode('server'); setState(s)
        es = new EventSource('/api/stream')
        es.onmessage = (e) => setState(JSON.parse(e.data))
      })
      .catch(() => {
        if (!alive) return
        saveLocal(loadLocal() || state)
        window.addEventListener('storage', onStorage)
      })

    return () => { alive = false; if (es) es.close(); window.removeEventListener('storage', onStorage) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const dispatch = useCallback(async (action) => {
    if (modeRef.current === 'server') {
      const r = await fetch('/api/action', { method: 'POST', body: JSON.stringify(action) })
      const s = await r.json()
      setState(s)
      return s
    }
    const next = reduce(loadLocal() || createSeed(), action)
    saveLocal(next); setState(next)
    return next
  }, [])

  return { state, dispatch, mode }
}
