// ---- Change these per shop before each demo / video ----
export const CAFE_NAME = 'Brew & Bite Café'
export const TAGLINE = 'Scan. Order. Relax. We’ll bring it to your table.'
export const RATING = '4.6 (1.2k)'
export const PREP_TIME = '15–20 min'
export const TABLE_COUNT = 12

// ---- Your branding (set SHOW_BRAND to false to hide it) ----
export const SHOW_BRAND = true
export const BRAND = { name: 'Next Digital Solutions', handle: '@nds.co_05', short: 'NDS' }

// Earlier sales today, so the dashboard looks like a real busy café.
// hourly = revenue (₹) for the previous 7 hours; currentHourBase = this hour before live orders.
export const BASELINE = {
  hourly: [1200, 1850, 2400, 3100, 2750, 3600, 2900],
  currentHourBase: 640,
  orders: 46,
  items: { 'Filter Coffee': 41, 'Masala Chai': 33, 'Masala Dosa': 27, 'Cold Coffee': 22, 'Veg Sandwich': 19, Cappuccino: 15 },
}
