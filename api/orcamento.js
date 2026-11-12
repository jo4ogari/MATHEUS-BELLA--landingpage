// Vercel: POST /api/orcamento (roda no servidor da Vercel, nunca no navegador).
// As variáveis LEADS_API_KEY, CRM_URL e SITE_ORIGIN ficam no painel da Vercel.
import { MAX_BODY_BYTES, avisosDeConfiguracao, ipDosCabecalhos, tratarPedido } from '../lib/orcamento.mjs'

avisosDeConfiguracao()

const responder = (status, body) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })

export async function POST(request) {
  const get = (h) => request.headers.get(h)
  if (Number(get('content-length') || 0) > MAX_BODY_BYTES) return responder(413, { ok: false })

  // Lê o corpo com limite de tamanho (não confia só no content-length).
  const reader = request.body?.getReader()
  if (!reader) return responder(400, { ok: false })
  const partes = []
  let tamanho = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    tamanho += value.byteLength
    if (tamanho > MAX_BODY_BYTES) {
      await reader.cancel()
      return responder(413, { ok: false })
    }
    partes.push(value)
  }

  const { status, body } = await tratarPedido({
    origin: get('origin'),
    host: get('x-forwarded-host') || get('host'),
    contentType: get('content-type'),
    body: Buffer.concat(partes).toString('utf8'),
    ip: ipDosCabecalhos(get),
    userAgent: get('user-agent'),
  })
  return responder(status, body)
}
