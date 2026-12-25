import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { find, message, total } from './src/shop.js'

const files = join(import.meta.dirname, 'public')
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' }

const send = (res, status, body, type = 'application/json') => {
  res.writeHead(status, { 'content-type': type, 'x-content-type-options': 'nosniff' })
  res.end(type === 'application/json' ? JSON.stringify(body) : body)
}

async function read(req) {
  let text = ''
  for await (const part of req) {
    text += part
    if (text.length > 10_000) throw new Error('That is too long.')
  }
  return JSON.parse(text || '{}')
}

export const server = createServer(async (req, res) => {
  const { pathname, searchParams } = new URL(req.url, 'http://x')
  try {
    if (req.method === 'GET' && pathname === '/api/products') return send(res, 200, find(searchParams.get('q') ?? '', searchParams.get('category') ?? ''))
    // Nothing is saved: orders and messages are only checked and answered.
    if (req.method === 'POST' && pathname === '/api/orders') return send(res, 201, { total: total((await read(req)).lines) })
    if (req.method === 'POST' && pathname === '/api/messages') return send(res, 201, { thanks: message(await read(req)).name })
  } catch (e) {
    return send(res, 400, { error: e instanceof SyntaxError ? 'Could not read that.' : e.message })
  }
  const name = pathname === '/' ? 'index.html' : pathname.slice(1)
  const type = types[extname(name)]
  const body = type && /^[\w-]+\.\w+$/.test(name) ? await readFile(join(files, name)).catch(() => null) : null
  if (!body) return send(res, 404, 'Page not found', 'text/plain')
  send(res, 200, body, type)
})

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = process.env.PORT || 3000
  const host = process.env.HOST || '127.0.0.1'
  server.listen(port, host, () => console.log(`Sample shop on http://${host}:${port}`))
}
