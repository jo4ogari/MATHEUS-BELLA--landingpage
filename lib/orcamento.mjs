// Recebe um pedido de orçamento do navegador, confere tudo e repassa ao CRM.
// Usado pelo server.mjs (no PC / Railway) e por api/orcamento.js (na Vercel).
//
// SEGURANÇA: a chave LEADS_API_KEY fica SÓ no servidor (variável de ambiente) e no CRM.
// Ela nunca vai para o navegador e nem viaja na requisição: o CRM recebe só uma
// ASSINATURA (HMAC-SHA256) do pedido + horário, que só quem tem a chave consegue gerar.
import { createHmac } from 'node:crypto'
import { DURACOES, FORMATOS, TIPOS_EVENTO, calcularTotal, getDuracao, getFormato } from '../src/data/precos.js'
import { montarMensagem, normalizarTelefone } from '../src/data/mensagem.js'

export const MAX_BODY_BYTES = 8 * 1024

const config = () => ({
  key: Buffer.from(process.env.LEADS_API_KEY || '', 'base64'),
  crmUrl: (process.env.CRM_URL || '').replace(/\/+$/, ''),
  // Um ou mais endereços do site, separados por vírgula (ex.: domínio oficial + endereço da Vercel).
  siteOrigins: (process.env.SITE_ORIGIN || '')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean),
})

export function avisosDeConfiguracao() {
  const { key, crmUrl } = config()
  if (key.length < 32) console.warn('[site] ATENÇÃO: LEADS_API_KEY ausente ou curta. Os pedidos não vão chegar no CRM.')
  if (!crmUrl) console.warn('[site] ATENÇÃO: CRM_URL não configurada. Os pedidos não vão chegar no CRM.')
  if (crmUrl && !crmSeguro(crmUrl)) console.warn('[site] ATENÇÃO: CRM_URL precisa começar com https:// (os pedidos não serão enviados).')
}

// Contra interceptação: os dados do cliente só viajam criptografados (HTTPS).
// Exceção: o próprio PC (localhost) e a rede interna da Railway, que não passam pela internet.
function crmSeguro(url) {
  try {
    const u = new URL(url)
    return u.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(u.hostname) || u.hostname.endsWith('.railway.internal')
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// Limite de pedidos por visitante (na memória)
// ---------------------------------------------------------------------------
const buckets = new Map()
const LIMITE = { janelaMs: 15 * 60 * 1000, max: 10 }

function permitir(ip) {
  const agora = Date.now()
  if (buckets.size > 5000) for (const [k, b] of buckets) if (b.resetAt <= agora) buckets.delete(k)
  let b = buckets.get(ip)
  if (!b || b.resetAt <= agora) {
    b = { count: 0, resetAt: agora + LIMITE.janelaMs }
    buckets.set(ip, b)
  }
  if (b.count >= LIMITE.max) return false
  b.count++
  return true
}

/**
 * IP do visitante. Railway e Vercel colocam o IP verdadeiro no x-real-ip (o visitante não consegue trocar).
 * Plano B: o ÚLTIMO item do x-forwarded-for (quem acrescenta é o servidor de entrada).
 */
export function ipDosCabecalhos(get, socketIp) {
  const real = get('x-real-ip')
  if (real && real.trim()) return real.trim().slice(0, 64)
  const fwd = String(get('x-forwarded-for') || '').split(',').map((s) => s.trim()).filter(Boolean)
  return (fwd[fwd.length - 1] || socketIp || 'sem-ip').slice(0, 64)
}

// ---------------------------------------------------------------------------
// Validação do pedido (nada que vem do navegador é confiável)
// ---------------------------------------------------------------------------
const CONTROLE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F​-‏‪-‮⁦-⁩]/g
const texto = (v, max) => (typeof v === 'string' ? v.replace(CONTROLE, '').trim().slice(0, max) : '')
const CAMPOS = new Set(['formatoId', 'duracaoId', 'dj', 'nome', 'telefone', 'data', 'cidade', 'tipo', 'mensagem', 'empresa', 't'])

function hojeBR() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())
}

/** Devolve o pedido limpo, 'robo' (descartar em silêncio) ou null (inválido). */
function validarPedido(b) {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return null
  if (Object.keys(b).some((k) => !CAMPOS.has(k))) return null
  // Isca preenchida ou enviado em menos de 3 s depois de abrir a página: robô.
  if (b.empresa) return 'robo'
  if (typeof b.t !== 'number' || b.t < 3000) return 'robo'

  const formato = FORMATOS.find((f) => f.id === b.formatoId)
  const duracao = DURACOES.find((d) => d.id === b.duracaoId)
  if (!formato || !duracao || typeof b.dj !== 'boolean') return null
  if (!TIPOS_EVENTO.includes(b.tipo)) return null

  const nome = texto(b.nome, 120)
  const cidade = texto(b.cidade, 120)
  const mensagem = texto(b.mensagem, 1000)
  const telefone = normalizarTelefone(texto(b.telefone, 20))
  const data = typeof b.data === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.data) ? b.data : null
  if (nome.length < 2 || cidade.length < 2 || !telefone || !data) return null
  if (Number.isNaN(Date.parse(data + 'T00:00:00Z')) || data < hojeBR() || data > '2100-12-31') return null

  return { formatoId: formato.id, duracaoId: duracao.id, dj: b.dj, nome, telefone, data, cidade, tipo: b.tipo, mensagem }
}

/** O pedido precisa vir da própria página (bloqueia outros sites mandando pedidos em nome do visitante). */
function origemValida(origin, host) {
  if (!origin) return false
  const { siteOrigins } = config()
  if (siteOrigins.length) return siteOrigins.includes(origin)
  // Sem SITE_ORIGIN (no PC): aceita o mesmo endereço em que a página foi aberta.
  try {
    return new URL(origin).host === host
  } catch {
    return false
  }
}

// ---------------------------------------------------------------------------
// Envio assinado para o CRM
// ---------------------------------------------------------------------------
async function enviarAoCrm(p, { ip, userAgent }) {
  const { key, crmUrl } = config()
  if (!crmSeguro(crmUrl)) throw new Error('CRM_URL sem https')
  const formato = getFormato(p.formatoId)
  const duracao = getDuracao(p.duracaoId)
  // O total é recalculado AQUI, com a tabela de preços do site (o navegador não decide valor).
  const total = calcularTotal({ formatoId: p.formatoId, duracaoId: p.duracaoId, dj: p.dj })
  const dados = { nome: p.nome, data: p.data, cidade: p.cidade, tipo: p.tipo, mensagem: p.mensagem }

  const corpo = JSON.stringify({
    name: p.nome,
    phone: p.telefone,
    eventDate: p.data,
    city: p.cidade,
    eventType: p.tipo,
    format: formato.nome,
    duration: duracao.resumo,
    dj: p.dj,
    estimateCents: Math.round(total * 100),
    message: p.mensagem || undefined,
    whatsappText: montarMensagem({ formato, duracao, dj: p.dj, total, dados }),
    visitorIp: ip,
    userAgent: userAgent ? userAgent.slice(0, 500) : null,
  })
  const ts = String(Date.now())
  const assinatura = createHmac('sha256', key).update(`${ts}.${corpo}`).digest('hex')

  const res = await fetch(`${crmUrl}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-mb-timestamp': ts, 'x-mb-signature': assinatura },
    body: corpo,
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw new Error(`CRM respondeu ${res.status}`)
}

/**
 * Trata um POST /api/orcamento já lido. Devolve { status, body } para quem chamou responder.
 * req = { origin, host, contentType, body (texto), ip, userAgent }
 */
export async function tratarPedido(req) {
  if (!origemValida(req.origin, req.host)) return { status: 403, body: { ok: false } }
  if (!String(req.contentType || '').startsWith('application/json')) return { status: 415, body: { ok: false } }

  let json
  try {
    json = JSON.parse(req.body)
  } catch {
    return { status: 400, body: { ok: false } }
  }

  const pedido = validarPedido(json)
  // Para robô a resposta é "ok" (não ensina o que foi detectado), mas nada é gravado.
  if (pedido === 'robo') return { status: 200, body: { ok: true } }
  if (!pedido) return { status: 400, body: { ok: false } }
  if (!permitir(req.ip)) return { status: 429, body: { ok: false } }

  const { key, crmUrl } = config()
  if (key.length < 32 || !crmUrl) return { status: 503, body: { ok: false } }
  try {
    await enviarAoCrm(pedido, req)
    return { status: 200, body: { ok: true } }
  } catch (err) {
    // Nunca registra a chave nem os dados da pessoa no log.
    console.error('[site] pedido não chegou no CRM:', err?.message)
    return { status: 502, body: { ok: false } }
  }
}
