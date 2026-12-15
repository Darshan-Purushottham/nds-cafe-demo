# QR Order + Live Kitchen Dashboard (Premium Demo)
Made by Next Digital Solutions (@nds.co_05). React + Vite + Tailwind CSS.

## Run it
Double-click **start-demo.bat** (Windows), or in a terminal:

    npm install
    npm run dev

Open the **Local** link (http://localhost:5173). The terminal also prints a **Network** link
(http://192.168.x.x:5173) - open that on a phone on the same Wi-Fi and orders sync live between devices.

## For your video
- **Split view** tab (laptop screen): phone on the left, kitchen on the right. Place an order, watch it land, hear the chime.
- **Auto demo** button on the Kitchen screen keeps orders flowing hands-free.
- **QR** button: shows a scannable QR per table. Paste the Network link into the box so a phone can scan it.
- Customer screen: 🛎️ button = Call waiter / Request bill, which pops up on the kitchen screen.
- **Reset** returns to the 3 sample orders.

## Customise per shop
- `src/config.js` - café name, tagline, tables, your branding, earlier-sales numbers
- `src/data.js`   - menu, prices, GST, sample orders

## Put it online (optional)
    npm run build
Upload `dist` to Netlify/Vercel. Online it syncs between tabs of the same browser
(the live cross-device server only runs with npm run dev / npm run preview).
