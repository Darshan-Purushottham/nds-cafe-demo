import { createSeed, bill } from '../data.js'

const NEXT = { new: 'preparing', preparing: 'ready', ready: 'served' }

// One reducer used by both the browser and the tiny dev server.
export function reduce(state, a) {
  switch (a.type) {
    case 'place': {
      const order = {
        no: state.nextNo, cid: a.cid, table: a.table, status: 'new', at: a.at,
        items: a.items, note: a.note || '', total: bill(a.items).total,
      }
      return { ...state, nextNo: state.nextNo + 1, orders: [order, ...state.orders].slice(0, 60) }
    }
    case 'advance':
      return { ...state, orders: state.orders.map((o) => (o.no === a.no && NEXT[o.status] ? { ...o, status: NEXT[o.status] } : o)) }
    case 'call':
      return { ...state, nextReq: state.nextReq + 1, requests: [...state.requests, { id: state.nextReq, table: a.table, kind: a.kind, at: a.at }] }
    case 'resolve':
      return { ...state, requests: state.requests.filter((r) => r.id !== a.id) }
    case 'reset':
      return createSeed()
    default:
      return state
  }
}
