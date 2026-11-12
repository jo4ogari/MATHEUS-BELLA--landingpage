// Texto do pedido que vai para o WhatsApp.
// Usado pela página (navegador) e pelo server.mjs (que monta o MESMO texto para o CRM).
import { DJ, brl } from './precos.js'

export const dataBR = (iso) => (iso ? iso.split('-').reverse().join('/') : '')

export function montarMensagem({ formato, duracao, dj, total, dados }) {
  const linhas = [
    'Olá, Matheus & Bella! Vim pelo site e quero um orçamento:',
    `• Formato: ${formato.nome} (${brl(formato.preco)})`,
    `• Duração: ${duracao.resumo}`,
    `• DJ simples (alugar som): ${dj ? `Sim (+ ${brl(DJ.preco)})` : 'Não'}`,
    `• Total estimado: ${brl(total)}`,
    `• Data: ${dataBR(dados.data)}`,
    `• Cidade: ${dados.cidade.trim()}`,
    `• Evento: ${dados.tipo}`,
    `• Nome: ${dados.nome.trim()}`,
  ]
  if (dados.mensagem.trim()) linhas.push(`Mensagem: ${dados.mensagem.trim()}`)
  // Intl usa espaço não separável depois do "R$"; troca por espaço comum
  return linhas.join('\n').replace(/ /g, ' ')
}

/** "(16) 99268-5352" -> "16992685352". Null se não parecer celular/telefone do Brasil. */
export function normalizarTelefone(valor) {
  let d = String(valor || '').replace(/\D/g, '')
  if ((d.length === 12 || d.length === 13) && d.startsWith('55')) d = d.slice(2)
  return d.length === 10 || d.length === 11 ? d : null
}
