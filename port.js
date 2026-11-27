// Fixed, app-unique port for Camofox. Persisted in port.txt; re-picked only if taken.
const fs = require('fs')
const net = require('net')
const path = require('path')
const FILE = path.join(__dirname, 'port.txt')
const free = (p) => new Promise((res) => {
  const s = net.createServer()
  s.once('error', () => res(false))
  s.listen(p, '127.0.0.1', () => s.close(() => res(true)))
})
module.exports = async () => {
  let saved = 0
  try { saved = parseInt(fs.readFileSync(FILE, 'utf8').trim(), 10) } catch (e) {}
  if (saved && await free(saved)) return saved
  for (let i = 0; i < 200; i++) {
    const p = 10000 + Math.floor(Math.random() * 39151)
    if (await free(p)) { fs.writeFileSync(FILE, String(p) + '\n'); return p }
  }
  throw new Error('no free port found')
}
