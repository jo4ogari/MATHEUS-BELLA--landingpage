// Servidor do site Matheus & Bella para rodar no PC (ou em qualquer servidor Node).
// Na Vercel ele NÃO é usado: lá a página é estática e o pedido vai para api/orcamento.js.
//  - Entrega a página pronta (pasta dist/, gerada por "npm run build").
//  - Recebe os pedidos de orçamento em POST /api/orcamento (a regra está em lib/orcamento.mjs).
//
// Uso: npm start   (lê o arquivo .env)
import { createServer } from 'node:http'
import { createReadStream, existsSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { MAX_BODY_BYTES, avisosDeConfiguracao, ipDosCabecalhos, tratarPedido } from './lib/orcamento.mjs'

const ROOT = path.dirname(fileURLToPath(import.meta.url))
if (existsSync(path.join(ROOT, '.env'))) process.loadEnvFile(path.join(ROOT, '.env'))
avisosDeConfiguracao()

const PORT = Number(process.env.PORT) || 8787
const DIST = path.join(ROOT, 'dist')
const IS_PROD = process.env.NODE_ENV === 'production'

// Mesmos cabeçalhos de segurança do vercel.json
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "media-src 'self'",
  // A página só consegue mandar dados para o próprio site (nunca direto para o CRM ou outro lugar).
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(IS_PROD ? ['upgrade-insecure-requests'] : []),
].join('; ')

const SECURITY_HEADERS = {
  'Content-Security-Policy': CSP,
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'Cross-Origin-Opener-Policy': 'same-origin-allow-popups',
  'Cross-Origin-Resource-Policy': 'same-origin',
  ...(IS_PROD ? { 'Strict-Transport-Security': 'max-age=31536000; includeSubDomains' } : {}),
}

function json(res, status, body) {
  res.writeHead(status, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  res.end(JSON.stringify(body))
}

async function rotaOrcamento(req, res) {
  if (req.method !== 'POST') return json(res, 405, { ok: false })

  // Lê o corpo com limite de tamanho.
  let tamanho = 0
  const partes = []
  try {
    for await (const parte of req) {
      tamanho += parte.length
      if (tamanho > MAX_BODY_BYTES) return json(res, 413, { ok: false })
      partes.push(parte)
    }
  } catch {
    return json(res, 400, { ok: false })
  }

  const get = (h) => {
    const v = req.headers[h]
    return Array.isArray(v) ? v[0] : v
  }
  const { status, body } = await tratarPedido({
    origin: get('origin'),
    host: get('x-forwarded-host') || get('host'),
    contentType: get('content-type'),
    body: Buffer.concat(partes).toString('utf8'),
    ip: ipDosCabecalhos(get, req.socket.remoteAddress),
    userAgent: get('user-agent'),
  })
  json(res, status, body)
}

// ---------------------------------------------------------------------------
// Arquivos da página
// ---------------------------------------------------------------------------
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
}

function arquivo(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...SECURITY_HEADERS, Allow: 'GET, HEAD' })
    return res.end()
  }
  let caminho
  try {
    caminho = decodeURIComponent(new URL(req.url, 'http://x').pathname)
  } catch {
    res.writeHead(400, SECURITY_HEADERS)
    return res.end()
  }
  // Impede sair da pasta dist/ (ex.: /../.env).
  let alvo = path.normalize(path.join(DIST, caminho))
  if (!alvo.startsWith(DIST + path.sep) && alvo !== DIST) {
    res.writeHead(404, SECURITY_HEADERS)
    return res.end()
  }
  if (!existsSync(alvo) || statSync(alvo).isDirectory()) alvo = path.join(DIST, 'index.html')
  if (!existsSync(alvo)) {
    res.writeHead(503, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' })
    return res.end('Rode "npm run build" antes de "npm start".')
  }

  const ext = path.extname(alvo).toLowerCase()
  const stat = statSync(alvo)
  const headers = {
    ...SECURITY_HEADERS,
    'Content-Type': TIPOS[ext] || 'application/octet-stream',
    // Arquivos com hash no nome (assets/) podem ficar em cache 1 ano; o resto, 1 hora; o HTML sempre atualiza.
    'Cache-Control': ext === '.html' ? 'no-cache' : caminho.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600',
    'Accept-Ranges': 'bytes',
  }

  // Vídeos: o navegador pede por pedaços (Range).
  const range = req.headers.range && /^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
  if (range) {
    const ini = range[1] ? Number(range[1]) : Math.max(stat.size - Number(range[2]), 0)
    const fim = range[1] && range[2] ? Math.min(Number(range[2]), stat.size - 1) : stat.size - 1
    if (ini > fim || ini >= stat.size) {
      res.writeHead(416, { ...headers, 'Content-Range': `bytes */${stat.size}` })
      return res.end()
    }
    res.writeHead(206, { ...headers, 'Content-Range': `bytes ${ini}-${fim}/${stat.size}`, 'Content-Length': fim - ini + 1 })
    if (req.method === 'HEAD') return res.end()
    return createReadStream(alvo, { start: ini, end: fim }).pipe(res)
  }
  res.writeHead(200, { ...headers, 'Content-Length': stat.size })
  if (req.method === 'HEAD') return res.end()
  createReadStream(alvo).pipe(res)
}

const server = createServer((req, res) => {
  const p = (req.url || '').split('?')[0]
  if (p === '/api/orcamento') return void rotaOrcamento(req, res)
  if (p.startsWith('/api/')) return json(res, 404, { ok: false })
  arquivo(req, res)
})
server.requestTimeout = 15000
server.headersTimeout = 10000
server.listen(PORT, () => console.log(`[site] rodando em http://localhost:${PORT}`))
