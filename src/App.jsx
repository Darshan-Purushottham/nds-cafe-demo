import { useEffect, useRef, useState } from 'react'
import Customer from './components/Customer'
import Dashboard from './components/Dashboard'
import QRModal from './components/QRModal'
import { useStore } from './store/useStore'
import { chime, unlockAudio } from './sound'
import { BRAND, TABLE_COUNT } from './config'

const initialTable = () => {
  const t = parseInt(new URLSearchParams(window.location.search).get('table'), 10)
  return t >= 1 && t <= TABLE_COUNT ? t : 5
}

function Phone({ children }) {
  return (
    <div className="relative h-full w-full overflow-hidden md:max-h-[800px] md:w-[390px] md:rounded-[46px] md:border-[10px] md:border-[#0c1514] md:shadow-2xl">
      <div className="pointer-events-none absolute left-1/2 top-0 z-50 hidden h-5 w-28 -translate-x-1/2 rounded-b-2xl bg-[#0c1514] md:block" />
      {children}
    </div>
  )
}

export default function App() {
  const { state, dispatch, mode } = useStore()
  const [view, setView] = useState('customer')
  const [table, setTable] = useState(initialTable)
  const [sound, setSound] = useState(true)
  const [qr, setQr] = useState(false)
  const [fresh, setFresh] = useState(null)
  const seen = useRef(null)

  useEffect(() => {
    const on = () => unlockAudio()
    window.addEventListener('pointerdown', on)
    return () => window.removeEventListener('pointerdown', on)
  }, [])

  // chime + highlight whenever a new order or service request arrives
  useEffect(() => {
    const ids = new Set([...state.orders.map((o) => 'o' + o.no), ...state.requests.map((r) => 'r' + r.id)])
    if (seen.current) {
      const newOrders = state.orders.filter((o) => !seen.current.has('o' + o.no))
      const newReq = state.requests.some((r) => !seen.current.has('r' + r.id))
      if (newOrders.length) {
        setFresh(Math.max(...newOrders.map((o) => o.no)))
        setTimeout(() => setFresh(null), 6000)
      }
      if (sound && view !== 'customer') {
        if (newOrders.length) chime('order')
        else if (newReq) chime('call')
      }
    }
    seen.current = ids
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state])

  const newCount = state.orders.filter((o) => o.status === 'new').length + state.requests.length
  const tabs = [['customer', 'Customer'], ['owner', 'Kitchen'], ['split', 'Split view']]
  const customer = <Customer state={state} dispatch={dispatch} table={table} setTable={setTable} />

  return (
    <div className="flex h-[100dvh] flex-col">
      <header className="shrink-0 bg-[#0a3033] px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2">
          <div className="flex flex-1 items-center gap-2 md:flex-none">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f2a900] font-display text-sm font-extrabold text-[#2b1d00]">{BRAND.short}</span>
            <div className="leading-tight">
              <p className="font-display text-sm font-bold">{BRAND.name}</p>
              <p className="text-[11px] opacity-70">Custom software demo</p>
            </div>
          </div>
          <nav className="order-last flex w-full gap-1 rounded-full bg-black/25 p-1 md:order-none md:mx-auto md:w-auto md:min-w-[22rem] md:flex-1 md:max-w-md" aria-label="Views">
            {tabs.map(([k, label]) => (
              <button key={k} onClick={() => setView(k)} aria-pressed={view === k}
                className={`relative flex-1 rounded-full px-3 py-2 text-sm font-bold ${k === 'split' ? 'hidden lg:block' : ''} ${view === k ? 'bg-white text-[#0a3033]' : 'text-white/90'}`}>
                {label}
                {k === 'owner' && newCount > 0 && <span className="ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#f2a900] px-1 text-xs text-[#2b1d00]">{newCount}</span>}
              </button>
            ))}
          </nav>
          <div className="flex gap-1.5">
            <button onClick={() => setSound((s) => !s)} aria-pressed={sound} aria-label={sound ? 'Mute order alerts' : 'Turn on order alerts'} className="h-9 w-9 rounded-xl bg-white/10 text-lg">{sound ? '🔔' : '🔕'}</button>
            <button onClick={() => setQr(true)} aria-label="Show table QR code" className="h-9 rounded-xl bg-white/10 px-3 text-sm font-bold">QR</button>
          </div>
        </div>
      </header>

      <main className="min-h-0 flex-1">
        {view === 'customer' && <div className="flex h-full justify-center md:p-4"><Phone>{customer}</Phone></div>}
        {view === 'owner' && <div className="h-full overflow-y-auto"><Dashboard state={state} dispatch={dispatch} mode={mode} fresh={fresh} /></div>}
        {view === 'split' && (
          <div className="grid h-full gap-4 p-4 lg:grid-cols-[390px_1fr]">
            <div className="flex h-full justify-center"><Phone>{customer}</Phone></div>
            <div className="h-full overflow-y-auto rounded-3xl"><Dashboard state={state} dispatch={dispatch} mode={mode} fresh={fresh} /></div>
          </div>
        )}
      </main>

      {qr && <QRModal onClose={() => setQr(false)} table={table} setTable={setTable} />}
    </div>
  )
}
