import { useEffect, useRef, useState } from 'react'
import { STATUS, rupees, minsAgo, agoText, randomOrder } from '../data'
import { BASELINE } from '../config'
import { useCountUp, useNow } from '../hooks'
import Footer from './Footer'

const card = 'rounded-2xl border border-[var(--line)] bg-[var(--card)] shadow-[var(--shadow)]'
const hourLabel = (h) => { const x = ((h % 24) + 24) % 24; return (x % 12 || 12) + (x < 12 ? 'am' : 'pm') }

function Stat({ icon, label, value, sub }) {
  return (
    <div className={`${card} p-4`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[var(--mute)]">{label}</p>
        <span className="text-lg">{icon}</span>
      </div>
      <p className="mt-1 truncate font-display text-2xl font-extrabold leading-tight">{value}</p>
      <p className="truncate text-xs text-[var(--mute)]">{sub || '\u00A0'}</p>
    </div>
  )
}

export default function Dashboard({ state, dispatch, mode, fresh }) {
  const now = useNow(10000)
  const [auto, setAuto] = useState(false)
  const ref = useRef(state)
  ref.current = state

  // "Auto demo": keeps new orders arriving and moves orders along, hands-free for recording.
  useEffect(() => {
    if (!auto) return
    const t = setInterval(() => {
      const live = ref.current.orders.filter((o) => o.status !== 'served')
      if (live.length < 8) dispatch(randomOrder())
      const movable = live.slice().sort((a, b) => a.at - b.at)
      if (movable.length > 2) dispatch({ type: 'advance', no: movable[Math.floor(Math.random() * movable.length)].no })
    }, 5000)
    return () => clearInterval(t)
  }, [auto, dispatch])

  const { orders, requests } = state
  const baseRev = BASELINE.hourly.reduce((a, b) => a + b, 0) + BASELINE.currentHourBase
  const liveRev = orders.reduce((s, o) => s + o.total, 0)
  const revenue = baseRev + liveRev
  const totalOrders = BASELINE.orders + orders.length
  const tally = { ...BASELINE.items }
  orders.forEach((o) => o.items.forEach((i) => { tally[i.name] = (tally[i.name] || 0) + i.qty }))
  const top = Object.entries(tally).sort((a, b) => b[1] - a[1])
  const liveOrders = orders.filter((o) => o.status !== 'served')

  const revC = useCountUp(revenue)
  const ordC = useCountUp(totalOrders)
  const aovC = useCountUp(Math.round(revenue / totalOrders))

  const hr = new Date(now).getHours()
  const bars = [...BASELINE.hourly, BASELINE.currentHourBase + liveRev].map((v, i) => ({ v, label: i === 7 ? 'Now' : hourLabel(hr - 7 + i) }))
  const maxBar = Math.max(...bars.map((b) => b.v))

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-4 pt-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold">Kitchen dashboard</h1>
          <p className="flex items-center gap-2 text-sm text-[var(--mute)]">
            <span className="live-dot inline-block h-2.5 w-2.5 rounded-full bg-[#22c55e]" />
            Live · {liveOrders.length} active · {mode === 'server' ? 'synced across devices' : 'synced across tabs'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-sm font-bold">
          <button onClick={() => setAuto((a) => !a)} aria-pressed={auto}
            className={`rounded-xl px-3 py-2 ${auto ? 'bg-[var(--brand)] text-[var(--onbrand)]' : 'border border-[var(--line)] bg-[var(--card)]'}`}>
            {auto ? '⏸ Auto demo on' : '▶ Auto demo'}
          </button>
          <button onClick={() => dispatch(randomOrder())} className="rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2">+ Simulate order</button>
          <button onClick={() => { setAuto(false); dispatch({ type: 'reset' }) }} className="rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2">↺ Reset</button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon="💰" label="Today’s revenue" value={rupees(revC)} sub="incl. 5% GST" />
        <Stat icon="🧾" label="Total orders" value={ordC} sub={`${liveOrders.length} in the kitchen now`} />
        <Stat icon="📈" label="Avg. order value" value={rupees(aovC)} sub="per order" />
        <Stat icon="🏆" label="Top selling item" value={top[0][0]} sub={`${top[0][1]} sold today`} />
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-3">
        <div className={`${card} p-4 lg:col-span-2`}>
          <p className="font-display font-bold">Revenue by hour</p>
          <div className="mt-3 flex h-36 items-end gap-2">
            {bars.map((b, i) => (
              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
                <span className="text-[10px] font-bold text-[var(--mute)]">{i === 7 ? rupees(b.v) : ''}</span>
                <div className="w-full rounded-t-lg transition-all duration-700" style={{ height: `${Math.max(6, (b.v / maxBar) * 100)}%`, background: i === 7 ? 'var(--gold)' : 'var(--brand)', opacity: i === 7 ? 1 : 0.75 }} />
                <span className="text-[10px] text-[var(--mute)]">{b.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={`${card} p-4`}>
          <p className="font-display font-bold">Best sellers today</p>
          <div className="mt-3 space-y-2.5">
            {top.slice(0, 4).map(([name, n]) => (
              <div key={name}>
                <div className="flex justify-between text-xs"><span className="font-medium">{name}</span><span className="text-[var(--mute)]">{n}</span></div>
                <div className="mt-1 h-2 rounded-full bg-[var(--bg)]"><div className="h-2 rounded-full bg-[var(--brand)] transition-all duration-700" style={{ width: `${(n / top[0][1]) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {requests.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {requests.map((r) => (
            <div key={r.id} className="flex items-center gap-3 rounded-xl border border-[var(--line)] bg-[var(--newbg)] px-3 py-2 text-sm text-[var(--new)]">
              <span>🛎️ <b>Table {r.table}</b> · {r.kind} · {agoText(r.at, now)}</span>
              <button onClick={() => dispatch({ type: 'resolve', id: r.id })} className="rounded-lg bg-[var(--card)] px-2.5 py-1 text-xs font-bold text-[var(--ink)]">Done</button>
            </div>
          ))}
        </div>
      )}

      <div className="mt-5 grid gap-4 md:grid-cols-3">
        {['new', 'preparing', 'ready'].map((s) => {
          const col = liveOrders.filter((o) => o.status === s)
          const m = STATUS[s]
          return (
            <section key={s} className="min-w-0">
              <h2 className="mb-2 flex items-center gap-2 font-display font-bold">
                <span className="rounded-full px-2.5 py-0.5 text-xs font-bold" style={{ background: `var(${m.b})`, color: `var(${m.c})` }}>{m.label}</span>
                <span className="text-sm text-[var(--mute)]">{col.length}</span>
              </h2>
              <div className="space-y-3">
                {col.length === 0 && <div className="rounded-2xl border border-dashed border-[var(--line)] p-6 text-center text-sm text-[var(--mute)]">No orders here yet</div>}
                {col.map((o) => {
                  const mins = minsAgo(o.at, now)
                  const late = (s === 'new' && mins >= 5) || mins >= 12
                  return (
                    <article key={o.no} className={`${card} p-4 ${fresh === o.no ? 'fresh' : ''}`}>
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-display text-lg font-extrabold">Table {o.table}</p>
                          <p className="text-xs text-[var(--mute)]">#{o.no}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{rupees(o.total)}</p>
                          <p className="mt-0.5 rounded-full px-2 py-0.5 text-[11px] font-bold" style={late ? { background: 'var(--latebg)', color: 'var(--late)' } : { color: 'var(--mute)' }}>
                            ⏱ {mins < 1 ? 'Just now' : mins + ' min'}
                          </p>
                        </div>
                      </div>
                      <ul className="my-3 space-y-1 text-sm">
                        {o.items.map((i) => <li key={i.id} className="flex gap-2"><span className="font-bold">{i.qty}×</span>{i.name}</li>)}
                      </ul>
                      {o.note && <p className="mb-3 rounded-lg bg-[var(--bg)] px-3 py-2 text-xs">📝 {o.note}</p>}
                      <button onClick={() => dispatch({ type: 'advance', no: o.no })} className="w-full rounded-xl py-2.5 text-sm font-bold" style={{ background: `var(${m.b})`, color: `var(${m.c})` }}>{m.btn}</button>
                    </article>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>
      <Footer />
    </div>
  )
}
