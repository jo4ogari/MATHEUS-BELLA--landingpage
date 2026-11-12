import { linkWhatsApp } from '../data/precos.js'
import { MENSAGEM_WHATSAPP_FLUTUANTE } from '../data/textos.js'
import { useOrcamento } from '../state/OrcamentoContext.jsx'
import { IconWhatsApp } from './ui.jsx'

export default function WhatsAppFloat() {
  const { barraVisivel } = useOrcamento()
  return (
    <a
      className={`wa-float ${barraVisivel ? 'is-up' : ''}`}
      href={linkWhatsApp(MENSAGEM_WHATSAPP_FLUTUANTE)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar com Matheus & Bella no WhatsApp"
    >
      <IconWhatsApp className="wa-ico" />
    </a>
  )
}
