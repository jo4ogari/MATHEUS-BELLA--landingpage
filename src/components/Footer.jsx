import { CONTATO, linkWhatsApp } from '../data/precos.js'
import { MENSAGEM_WHATSAPP_FLUTUANTE } from '../data/textos.js'
import { IconInstagram, IconWhatsApp } from './ui.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <div className="footer-brand">
          <img src="/logo.png" alt="Matheus & Bella" height="44" loading="lazy" />
          <p>Show ao vivo em Ribeirão Preto e região</p>
        </div>
        <ul className="footer-links">
          <li>
            <a href={linkWhatsApp(MENSAGEM_WHATSAPP_FLUTUANTE)} target="_blank" rel="noopener noreferrer">
              <IconWhatsApp className="ico" /> {CONTATO.whatsappFormatado}
            </a>
          </li>
          <li>
            <a href={CONTATO.instagram} target="_blank" rel="noopener noreferrer">
              <IconInstagram className="ico" /> {CONTATO.instagramHandle}
            </a>
          </li>
        </ul>
        <p className="footer-copy">© 2026 Matheus &amp; Bella</p>
      </div>
    </footer>
  )
}
