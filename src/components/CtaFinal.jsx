import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AnchorLink, IconArrow, IconWhatsApp } from './ui.jsx'
import { linkWhatsApp } from '../data/precos.js'
import { MENSAGEM_WHATSAPP_SIMPLES } from '../data/textos.js'
import { prefersReducedMotion } from '../hooks/env.js'

gsap.registerPlugin(ScrollTrigger)

export default function CtaFinal() {
  const sectionRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.cta-bigtext', { xPercent: 8 }, {
        xPercent: -8, ease: 'none',
        scrollTrigger: { trigger: sectionRef.current, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    }, sectionRef)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={sectionRef} className="section cta-final" aria-labelledby="cta-titulo">
      <div className="cta-bigtext" aria-hidden="true">Matheus &amp; Bella</div>
      <div className="container cta-inner">
        <h2 id="cta-titulo" className="h2 h2-xl gs-title">
          Sua data pode <span className="grad">ser a próxima.</span>
        </h2>
        <div className="cta-actions gs-fade">
          <AnchorLink to="propostas" className="btn btn-primary btn-lg btn-magnetic">
            Montar meu orçamento <IconArrow className="ico" />
          </AnchorLink>
          <a className="btn btn-ghost btn-lg" href={linkWhatsApp(MENSAGEM_WHATSAPP_SIMPLES)} target="_blank" rel="noopener noreferrer">
            <IconWhatsApp className="ico" /> Chamar no WhatsApp
          </a>
        </div>
      </div>
    </section>
  )
}
