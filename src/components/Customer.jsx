import { useState } from 'react'
import { MENU, CATEGORIES, CAT_TINT, bill, rupees, line } from '../data'
import { CAFE_NAME, TAGLINE, TABLE_COUNT, RATING, PREP_TIME } from '../config'
import Footer from './Footer'

const card = 'rounded-2xl border border-[var(--line)] bg-[var(--card)] shadow-[var(--shadow)]'
const STEPS = [['new', 'Received'], ['preparing', 'Preparing'], ['ready', 'Ready'], ['served', 'Served']]
const MSG = {
  new: 'The kitchen has your order.',
  preparing: 'Being freshly prepared for you.',
  ready: 'Ready! It’s on its way to your table.',
  served: 'Enjoy your meal. 🙏',
}
const ETA = { new: '12–15 min', preparing: '5–8 min', ready: 'Now', served: '' }
const HELP = [['Call waiter', '🙋'], ['Request bill', '🧾'], ['Water refill', '💧'], ['Extra cutlery', '🍴']]

function VegDot({ veg }) {
  const c = veg ? '#16A34A' : '#B91C1C'
  return (
    <span className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border-2" style={{ borderColor: c }} title={veg ? 'Vegetarian' : 'Non-vegetarian'}>
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />
    </span>
  )
}

function Sheet({ title, onClose, children }) {
  return (
    <div className="absolute inset-0 z-30 flex items-end bg-black/50" onClick={onClose}>
      <div className="sheet-in max-h-[90%] w-full overflow-y-auto rounded-t-3xl bg-[var(--card)] p-5" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold">{title}</h2>
          <button aria-label="Close" onClick={onClose} className="h-8 w-8 rounded-full bg-[var(--bg)] font-bold">✕</button>
        </div>
        {children}
      </div>
    </div>
  )
}

function Stepper({ qty, onChange, name }) {
  return (
    <div className="flex items-center gap-2 rounded-full bg-[var(--bg)] p-1">
      <button aria-label={`Remove one ${name}`} onClick={() => onChange(-1)} className="h-8 w-8 rounded-full bg-[var(--card)] text-lg font-bold shadow-sm">−</button>
      <span className="w-4 text-center font-bold">{qty}</span>
      <button aria-label={`Add one ${name}`} onClick={() => onChange(1)} className="h-8 w-8 rounded-full bg-[var(--brand)] text-lg font-bold text-[var(--onbrand)]">+</button>
    </div>
  )
}

export default function Customer({ state, dispatch, table, setTable }) {
  const [cat, setCat] = useState('Coffee')
  const [q, setQ] = useState('')
  const [cart, setCart] = useState({})
  const [sheet, setSheet] = useState(null)
  const [note, setNote] = useState('')
  const [trackCid, setTrackCid] = useState(null)
  const [toast, setToast] = useState(null)

  const flash = (m) => { setToast(m); setTimeout(() => setToast(null), 3200) }
  const change = (id, d) => setCart((c) => {
    const n = { ...c }; const v = Math.max(0, (c[id] || 0) + d)
    if (v) n[id] = v; else delete n[id]
    return n
  })

  const items = Object.entries(cart).map(([id, n]) => line(+id, n))
  const count = items.reduce((s, i) => s + i.qty, 0)
  const b = bill(items)
  const mine = state.orders.find((o) => o.cid === trackCid)
  const tracking = mine && mine.status !== 'served'
  const list = q.trim()
    ? MENU.filter((m) => m.name.toLowerCase().includes(q.trim().toLowerCase()))
    : MENU.filter((m) => m.cat === cat)

  const place = async () => {
    if (!items.length) return
    const cid = Math.random().toString(36).slice(2, 9)
    await dispatch({ type: 'place', cid, table, items, note: note.trim(), at: Date.now() })
    setCart({}); setNote(''); setTrackCid(cid); setSheet('track')
  }
  const help = async (kind) => {
    await dispatch({ type: 'call', table, kind, at: Date.now() })
    setSheet(null); flash(`${kind} sent · we’ll be right with you`)
  }

  return (
    <div className="relative flex h-full flex-col bg-[var(--bg)]">
      <div className="no-scrollbar flex-1 overflow-y-auto">
        {/* hero */}
        <div className="relative overflow-hidden px-5 pb-6 pt-7 text-white" style={{ background: 'linear-gradient(140deg,#0a3033 0%,#0f5257 55%,#16807a 100%)' }}>
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
          <div className="absolute -bottom-12 right-10 h-28 w-28 rounded-full bg-[#f2a900]/25" />
          <p className="relative text-xs opacity-80">Welcome to</p>
          <h1 className="relative font-display text-3xl font-extrabold leading-tight">{CAFE_NAME}</h1>
          <p className="relative mt-1 max-w-[16rem] text-sm opacity-85">{TAGLINE}</p>
          <div className="relative mt-4 flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="rounded-full bg-white/15 px-3 py-1">★ {RATING}</span>
            <span className="rounded-full bg-white/15 px-3 py-1">⏱ {PREP_TIME}</span>
            <label className="flex items-center gap-1 rounded-full bg-[#f2a900] px-3 py-1 font-bold text-[#2b1d00]">
              <span className="sr-only">Table number</span>🪑
              <select aria-label="Table number" value={table} onChange={(e) => setTable(+e.target.value)} className="bg-transparent font-bold outline-none">
                {Array.from({ length: TABLE_COUNT }, (_, i) => <option key={i} value={i + 1} className="text-black">Table {i + 1}</option>)}
              </select>
            </label>
          </div>
        </div>

        {tracking && (
          <button onClick={() => setSheet('track')} className={`${card} mx-4 -mt-3 flex w-[calc(100%-2rem)] items-center justify-between p-3 text-left`}>
            <span className="text-sm"><b>Order #{mine.no}</b> · {MSG[mine.status]}</span>
            <span className="rounded-full bg-[var(--readybg)] px-2.5 py-1 text-xs font-bold text-[var(--ready)]">Track</span>
          </button>
        )}

        {/* search + categories */}
        <div className="px-4 pt-4">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the menu" aria-label="Search the menu"
            className="w-full rounded-xl border border-[var(--line)] bg-[var(--card)] px-4 py-3 text-sm shadow-[var(--shadow)]" />
        </div>
        <div className="no-scrollbar sticky top-0 z-10 flex gap-2 overflow-x-auto bg-[var(--bg)] px-4 py-3">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => { setCat(c); setQ('') }}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${cat === c && !q ? 'bg-[var(--brand)] text-[var(--onbrand)]' : 'border border-[var(--line)] bg-[var(--card)]'}`}>{c}</button>
          ))}
        </div>

        {/* items */}
        <div className="space-y-3 px-4 pb-4">
          {list.length === 0 && <p className="py-8 text-center text-sm text-[var(--mute)]">Nothing matches “{q}”. Try another dish.</p>}
          {list.map((m) => {
            const n = cart[m.id] || 0
            return (
              <div key={m.id} className={`${card} flex gap-3 p-3`}>
                <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl text-5xl" style={{ background: CAT_TINT[m.cat] }}>{m.e}</div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-center gap-2">
                    <VegDot veg={m.veg} />
                    {m.best && <span className="rounded-full bg-[var(--newbg)] px-2 py-0.5 text-[10px] font-bold text-[var(--new)]">🔥 Bestseller</span>}
                  </div>
                  <p className="mt-1 font-bold leading-tight">{m.name}</p>
                  <p className="line-clamp-2 text-xs text-[var(--mute)]">{m.d}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <p className="font-display text-lg font-extrabold">{rupees(m.price)}</p>
                    {n ? <Stepper qty={n} onChange={(d) => change(m.id, d)} name={m.name} />
                      : <button onClick={() => change(m.id, 1)} className="rounded-full border-2 border-[var(--brand)] px-5 py-1.5 text-sm font-extrabold text-[var(--brand)]">ADD</button>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <Footer />
      </div>

      {/* bottom bar */}
      <div className="flex items-center gap-2 border-t border-[var(--line)] bg-[var(--card)] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <button onClick={() => setSheet('help')} aria-label="Call waiter or get help" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--bg)] text-xl">🛎️</button>
        {count > 0 ? (
          <button onClick={() => setSheet('cart')} className="flex h-12 flex-1 items-center justify-between rounded-xl bg-[var(--gold)] px-4 font-extrabold text-[var(--ongold)]">
            <span>View cart · {count} {count > 1 ? 'items' : 'item'}</span><span>{rupees(b.total)}</span>
          </button>
        ) : tracking ? (
          <button onClick={() => setSheet('track')} className="h-12 flex-1 rounded-xl bg-[var(--brand)] font-extrabold text-[var(--onbrand)]">Track order #{mine.no}</button>
        ) : (
          <button disabled className="h-12 flex-1 rounded-xl bg-[var(--bg)] font-bold text-[var(--mute)]">Add items to place an order</button>
        )}
      </div>

      {toast && <div role="status" className="toast-in absolute inset-x-4 top-4 z-40 rounded-xl bg-[var(--ink)] p-3 text-center text-sm font-medium text-[var(--bg)] shadow-xl">{toast}</div>}

      {sheet === 'cart' && (
        <Sheet title={`Your order · Table ${table}`} onClose={() => setSheet(null)}>
          {items.map((i) => (
            <div key={i.id} className="flex items-center justify-between gap-2 py-2">
              <div className="min-w-0"><p className="truncate text-sm font-bold">{i.name}</p><p className="text-xs text-[var(--mute)]">{rupees(i.price)} each</p></div>
              <Stepper qty={i.qty} onChange={(d) => change(i.id, d)} name={i.name} />
              <p className="w-16 text-right text-sm font-bold">{rupees(i.price * i.qty)}</p>
            </div>
          ))}
          <input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Note for the kitchen (less sugar, no onion…)" aria-label="Note for the kitchen"
            className="my-3 w-full rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-3 text-sm" />
          <div className="space-y-1 border-t border-[var(--line)] pt-3 text-sm">
            <div className="flex justify-between text-[var(--mute)]"><span>Subtotal</span><span>{rupees(b.sub)}</span></div>
            <div className="flex justify-between text-[var(--mute)]"><span>GST (5%)</span><span>{rupees(b.gst)}</span></div>
            <div className="flex justify-between pt-1 font-display text-lg font-extrabold"><span>Total</span><span>{rupees(b.total)}</span></div>
          </div>
          <button onClick={place} className="mt-4 h-12 w-full rounded-xl bg-[var(--gold)] font-extrabold text-[var(--ongold)]">Place Order · {rupees(b.total)}</button>
        </Sheet>
      )}

      {sheet === 'track' && mine && (
        <Sheet title={`Order #${mine.no}`} onClose={() => setSheet(null)}>
          <p className="text-sm text-[var(--mute)]">Table {mine.table}{ETA[mine.status] ? ` · ready in ${ETA[mine.status]}` : ''}</p>
          <div className="my-5 flex items-center">
            {STEPS.map(([k, label], i) => {
              const cur = STEPS.findIndex(([s]) => s === mine.status)
              const done = i <= cur
              return (
                <div key={k} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center gap-1">
                    <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${done ? 'bg-[var(--brand)] text-[var(--onbrand)]' : 'border-2 border-[var(--line)] text-[var(--mute)]'} ${i === cur ? 'live-dot' : ''}`}>{done ? '✓' : i + 1}</span>
                    <span className="text-[11px] font-medium">{label}</span>
                  </div>
                  {i < STEPS.length - 1 && <div className={`mx-1 mb-5 h-0.5 flex-1 ${i < cur ? 'bg-[var(--brand)]' : 'bg-[var(--line)]'}`} />}
                </div>
              )
            })}
          </div>
          <p className="rounded-xl bg-[var(--readybg)] p-3 text-center text-sm font-bold text-[var(--ready)]">{MSG[mine.status]}</p>
          <div className="mt-4 space-y-1 text-sm">
            {mine.items.map((i) => <div key={i.id} className="flex justify-between"><span>{i.qty} × {i.name}</span><span>{rupees(i.qty * i.price)}</span></div>)}
            <div className="flex justify-between border-t border-[var(--line)] pt-2 font-extrabold"><span>Total paid at counter</span><span>{rupees(mine.total)}</span></div>
          </div>
          <button onClick={() => setSheet(null)} className="mt-4 h-12 w-full rounded-xl border-2 border-[var(--brand)] font-extrabold text-[var(--brand)]">Order something more</button>
        </Sheet>
      )}

      {sheet === 'help' && (
        <Sheet title={`How can we help? · Table ${table}`} onClose={() => setSheet(null)}>
          <div className="grid grid-cols-2 gap-3">
            {HELP.map(([k, e]) => (
              <button key={k} onClick={() => help(k)} className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 font-bold">
                <span className="text-3xl">{e}</span>{k}
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  )
}
