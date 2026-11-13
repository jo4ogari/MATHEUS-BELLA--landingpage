// ÚNICO lugar com preços, formatos e contatos. Altere aqui.

export const FORMATOS = [
  {
    id: 'voz-violao',
    nome: 'Voz e violão',
    titulo: 'Voz e violão',
    preco: 600,
    descricao: 'O essencial, intimista e animado. Ideal para aniversários, bares e eventos menores.',
    selo: null,
  },
  {
    id: 'voz-violao-bateria',
    nome: 'Voz, violão e baterista',
    titulo: 'Voz, violão e baterista',
    preco: 900,
    descricao: 'Mais energia e ritmo, sem perder a proximidade com o público.',
    // Selo sugerido. Para remover, troque por: selo: null
    selo: 'Mais pedido',
    destaque: true,
  },
  {
    id: 'banda-completa',
    nome: 'Banda completa',
    titulo: 'Banda completa',
    preco: 3000,
    descricao: 'Show completo de palco para festas grandes e casamentos.',
    selo: null,
  },
]

export const DJ = {
  nome: 'DJ simples (alugar som)',
  preco: 500,
}

// Para oferecer outras durações no futuro, adicione itens aqui
// (ex.: { id: '4h', nome: '4h de música', ..., adicional: 400 }).
export const DURACOES = [
  {
    id: '2h30',
    nome: '2h30 de música',
    detalhe: 'em blocos de 30 min tocados, com pausas curtas entre eles',
    resumo: '2h30 (blocos de 30 min)',
    curto: 'blocos de 30 min',
    adicional: 0,
  },
  {
    id: '2h30-direto',
    nome: '2h30 sem pausas',
    detalhe: 'música do início ao fim, sem intervalos',
    resumo: '2h30 (sem pausas)',
    curto: 'sem pausas',
    adicional: 0,
  },
]

export const REGIAO = 'Ribeirão Preto e região'
export const AVISO_PRECO = 'Valores para Ribeirão Preto e região. O intervalo não altera o valor.'
export const AVISO_ESTIMATIVA = 'Estimativa para Ribeirão Preto e região. A confirmação final acontece no WhatsApp.'

export const CONTATO = {
  whatsapp: '5516992685352',
  whatsappFormatado: '+55 16 99268-5352',
  instagram: 'https://www.instagram.com/matheusebellaoficial/',
  instagramHandle: '@matheusebellaoficial',
}

export const TIPOS_EVENTO = ['Aniversário', 'Casamento', 'Bar/Restaurante', 'Confraternização', 'Formatura', 'Outro']

const fmtCentavos = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const fmtInteiro = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0, minimumFractionDigits: 0 })

/** R$ 1.100,00 */
export const brl = (n) => fmtCentavos.format(n)
/** R$ 1.100 */
export const brlCurto = (n) => fmtInteiro.format(n)

export const getFormato = (id) => FORMATOS.find((f) => f.id === id) || null
export const getDuracao = (id) => DURACOES.find((d) => d.id === id) || DURACOES[0]

export function calcularTotal({ formatoId, duracaoId, dj }) {
  const formato = getFormato(formatoId)
  if (!formato) return 0
  return formato.preco + getDuracao(duracaoId).adicional + (dj ? DJ.preco : 0)
}

export const linkWhatsApp = (texto) => `https://wa.me/${CONTATO.whatsapp}?text=${encodeURIComponent(texto)}`
