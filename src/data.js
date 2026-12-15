export const MENU = [
  { id: 1, cat: 'Coffee', name: 'Filter Coffee', price: 60, e: '☕', d: 'Mysuru-style decoction, frothed with milk', veg: true, best: true },
  { id: 2, cat: 'Coffee', name: 'Masala Chai', price: 40, e: '🫖', d: 'Ginger, cardamom and strong Assam', veg: true },
  { id: 3, cat: 'Coffee', name: 'Cappuccino', price: 120, e: '☕', d: 'Double shot with velvety foam', veg: true },
  { id: 4, cat: 'Coffee', name: 'Cold Coffee', price: 140, e: '🧋', d: 'Blended with ice cream, chocolate drizzle', veg: true, best: true },
  { id: 5, cat: 'Snacks', name: 'Veg Sandwich', price: 110, e: '🥪', d: 'Grilled with mint chutney and cheese', veg: true },
  { id: 6, cat: 'Snacks', name: 'Masala Dosa', price: 120, e: '🥞', d: 'Crisp dosa, potato palya, coconut chutney', veg: true, best: true },
  { id: 7, cat: 'Snacks', name: 'Samosa (2 pcs)', price: 50, e: '🥟', d: 'Hot, flaky, with tamarind dip', veg: true },
  { id: 8, cat: 'Snacks', name: 'French Fries', price: 90, e: '🍟', d: 'Peri-peri seasoning', veg: true },
  { id: 12, cat: 'Snacks', name: 'Chicken Club Sandwich', price: 170, e: '🥪', d: 'Grilled chicken, egg, lettuce, garlic mayo', veg: false },
  { id: 9, cat: 'Combos', name: 'Chai + Samosa', price: 80, e: '🍵', d: 'Masala chai with 2 samosas', veg: true },
  { id: 10, cat: 'Combos', name: 'Sandwich + Cold Coffee', price: 220, e: '🥪', d: 'Save ₹30 on the pair', veg: true, best: true },
  { id: 11, cat: 'Combos', name: 'Dosa + Filter Coffee', price: 160, e: '🥞', d: 'South Indian breakfast classic', veg: true },
  { id: 13, cat: 'Desserts', name: 'Choco Brownie', price: 130, e: '🍫', d: 'Warm, fudgy, with vanilla ice cream', veg: true },
  { id: 14, cat: 'Desserts', name: 'Gulab Jamun (2 pcs)', price: 70, e: '🍮', d: 'Soft, saffron-scented syrup', veg: true },
]
export const CATEGORIES = ['Coffee', 'Snacks', 'Combos', 'Desserts']
export const CAT_TINT = {
  Coffee: 'rgba(180,110,50,.18)', Snacks: 'rgba(230,160,30,.2)',
  Combos: 'rgba(20,130,120,.18)', Desserts: 'rgba(210,70,120,.15)',
}

const byId = Object.fromEntries(MENU.map((m) => [m.id, m]))
export const line = (id, qty) => ({ id, name: byId[id].name, price: byId[id].price, qty })
export const GST = 0.05
export const bill = (items) => {
  const sub = items.reduce((s, i) => s + i.price * i.qty, 0)
  const gst = Math.round(sub * GST)
  return { sub, gst, total: sub + gst }
}
export const rupees = (n) => '₹' + Math.round(n).toLocaleString('en-IN')
export const minsAgo = (t, now = Date.now()) => Math.max(0, Math.floor((now - t) / 60000))
export const agoText = (t, now) => { const m = minsAgo(t, now); return m < 1 ? 'Just now' : m + ' min ago' }

export const STATUS = {
  new: { label: 'New', c: '--new', b: '--newbg', next: 'preparing', btn: 'Mark as Preparing' },
  preparing: { label: 'Preparing', c: '--prep', b: '--prepbg', next: 'ready', btn: 'Mark as Ready' },
  ready: { label: 'Ready', c: '--ready', b: '--readybg', next: 'served', btn: 'Mark as Served' },
}

export function createSeed() {
  const t = Date.now()
  const mk = (no, table, status, mins, items, note = '') => ({ no, cid: 'seed' + no, table, status, at: t - mins * 60000, items, note, total: bill(items).total })
  return {
    orders: [
      mk(1003, 2, 'new', 1.5, [line(4, 2), line(8, 1)], 'Less sugar in cold coffee'),
      mk(1002, 7, 'preparing', 8, [line(10, 1), line(2, 2)]),
      mk(1001, 4, 'ready', 15, [line(6, 2), line(1, 2)]),
    ],
    requests: [{ id: 1, table: 9, kind: 'Request bill', at: t - 60000 }],
    nextNo: 1004,
    nextReq: 2,
  }
}

export function randomOrder() {
  const pick = () => MENU[Math.floor(Math.random() * MENU.length)].id
  const ids = [...new Set([pick(), pick(), pick()])].slice(0, 1 + Math.floor(Math.random() * 3))
  return {
    type: 'place', cid: Math.random().toString(36).slice(2, 9), at: Date.now(),
    table: 1 + Math.floor(Math.random() * 12),
    items: ids.map((id) => line(id, 1 + Math.floor(Math.random() * 2))),
  }
}
