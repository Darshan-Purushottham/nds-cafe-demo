import { BRAND, SHOW_BRAND } from '../config'

export default function Footer() {
  if (!SHOW_BRAND) return null
  return (
    <p className="px-4 py-5 text-center text-xs text-[var(--mute)]">
      Demo by <span className="font-bold">{BRAND.name}</span> · {BRAND.handle}
    </p>
  )
}
