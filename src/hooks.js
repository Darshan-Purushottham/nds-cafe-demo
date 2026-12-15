import { useEffect, useRef, useState } from 'react'

export function useNow(ms = 15000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), ms); return () => clearInterval(t) }, [ms])
  return now
}

export function useCountUp(value, duration = 700) {
  const [shown, setShown] = useState(value)
  const from = useRef(value)
  useEffect(() => {
    const start = performance.now(); const f = from.current; let raf
    const step = (t) => {
      const p = Math.min(1, (t - start) / duration)
      setShown(Math.round(f + (value - f) * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(step); else from.current = value
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [value, duration])
  return shown
}
