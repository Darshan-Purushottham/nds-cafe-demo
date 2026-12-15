import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { reduce } from './src/store/reducer.js'
import { createSeed } from './src/data.js'

// Tiny in-memory "backend": lets the phone, the kitchen screen and any other
// device on the same Wi-Fi share the same live orders (REST + server-sent events).
function liveApi() {
  let state = createSeed()
  const clients = new Set()
  const push = () => clients.forEach((res) => res.write(`data: ${JSON.stringify(state)}\n\n`))

  const handler = (req, res, next) => {
    const url = (req.url || '').split('?')[0]
    if (url === '/api/state') {
      res.setHeader('Content-Type', 'application/json')
      return res.end(JSON.stringify(state))
    }
    if (url === '/api/stream') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
      res.write(`data: ${JSON.stringify(state)}\n\n`)
      clients.add(res)
      const ping = setInterval(() => res.write(': ping\n\n'), 20000)
      req.on('close', () => { clearInterval(ping); clients.delete(res) })
      return
    }
    if (url === '/api/action' && req.method === 'POST') {
      let body = ''
      req.on('data', (c) => (body += c))
      req.on('end', () => {
        try { state = reduce(state, JSON.parse(body)); push() } catch (e) { /* ignore bad input */ }
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify(state))
      })
      return
    }
    next()
  }

  return {
    name: 'nds-live-api',
    configureServer(server) { server.middlewares.use(handler) },
    configurePreviewServer(server) { server.middlewares.use(handler) },
  }
}

export default defineConfig({ plugins: [react(), liveApi()] })
