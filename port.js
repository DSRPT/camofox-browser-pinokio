// Fixed, app-unique port for Camofox. Persisted in port.txt.
// The saved port is kept even when it is busy because Camofox itself (or a
// previous instance still shutting down) holds it. A new port is picked only
// when something else has taken it, so agents or tools configured with this
// port do not go stale on every restart.
const fs = require('fs')
const net = require('net')
const http = require('http')
const path = require('path')
const FILE = path.join(__dirname, 'port.txt')
const free = (p) => new Promise((res) => {
  const s = net.createServer()
  s.once('error', () => res(false))
  s.listen(p, '127.0.0.1', () => s.close(() => res(true)))
})
const isCamofox = (p) => new Promise((res) => {
  const req = http.get({ host: '127.0.0.1', port: p, path: '/health', timeout: 1500 }, (r) => {
    let b = ''
    r.on('data', (d) => { b += d })
    r.on('end', () => res(/"engine"\s*:\s*"camoufox"/.test(b)))
  })
  req.on('error', () => res(false))
  req.on('timeout', () => { req.destroy(); res(false) })
})
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
module.exports = async () => {
  let saved = 0
  try { saved = parseInt(fs.readFileSync(FILE, 'utf8').trim(), 10) } catch (e) {}
  if (saved) {
    // Give a previous instance up to ~15s to release the port.
    for (let i = 0; i < 15; i++) {
      if (await free(saved)) return saved
      await sleep(1000)
    }
    // Still busy: if it is Camofox, keep the pin rather than drifting.
    if (await isCamofox(saved)) return saved
  }
  for (let i = 0; i < 200; i++) {
    const p = 10000 + Math.floor(Math.random() * 39151)
    if (await free(p)) { fs.writeFileSync(FILE, String(p) + '\n'); return p }
  }
  throw new Error('no free port found')
}
