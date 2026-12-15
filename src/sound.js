let ctx
export function unlockAudio() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)()
    if (ctx.state === 'suspended') ctx.resume()
  } catch { /* ignore */ }
}
export function chime(kind = 'order') {
  if (!ctx) return
  const notes = kind === 'order' ? [880, 1318, 1760] : [660, 520]
  notes.forEach((f, i) => {
    const o = ctx.createOscillator(); const g = ctx.createGain()
    const t = ctx.currentTime + i * 0.15
    o.type = 'sine'; o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.22, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4)
    o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + 0.45)
  })
}
