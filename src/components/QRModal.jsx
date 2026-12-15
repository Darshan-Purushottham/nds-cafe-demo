import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { CAFE_NAME, TABLE_COUNT } from '../config'

export default function QRModal({ onClose, table, setTable }) {
  const base = window.location.origin + window.location.pathname
  const [url, setUrl] = useState(base)
  const [img, setImg] = useState('')
  const full = `${url}${url.includes('?') ? '&' : '?'}table=${table}`

  useEffect(() => {
    QRCode.toDataURL(full, { margin: 1, width: 360, color: { dark: '#0b3b3e', light: '#ffffff' } }).then(setImg).catch(() => setImg(''))
  }, [full])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div className="sheet-in w-full max-w-sm rounded-3xl bg-[var(--card)] p-6 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <p className="font-display text-xl font-extrabold">{CAFE_NAME}</p>
        <p className="text-sm text-[var(--mute)]">Scan to see the menu and order</p>
        <div className="mx-auto my-4 w-56 rounded-2xl bg-white p-3 shadow">
          {img && <img src={img} alt={`QR code for table ${table}`} className="w-full" />}
        </div>
        <div className="flex items-center justify-center gap-2 text-sm">
          <label htmlFor="qt" className="font-medium">QR for</label>
          <select id="qt" value={table} onChange={(e) => setTable(+e.target.value)} className="rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 font-bold">
            {Array.from({ length: TABLE_COUNT }, (_, i) => <option key={i} value={i + 1}>Table {i + 1}</option>)}
          </select>
        </div>
        <label htmlFor="qu" className="mt-4 block text-left text-xs font-medium text-[var(--mute)]">Menu address (to scan with a phone on the same Wi-Fi, paste the “Network” address shown in your terminal)</label>
        <input id="qu" value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1 w-full rounded-lg border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-sm" />
        <button onClick={onClose} className="mt-5 w-full rounded-xl bg-[var(--brand)] py-3 font-bold text-[var(--onbrand)]">Done</button>
      </div>
    </div>
  )
}
