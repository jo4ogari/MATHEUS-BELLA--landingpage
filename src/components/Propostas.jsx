import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { AVISO_PRECO, DJ, DURACOES, FORMATOS, brlCurto } from '../data/precos.js'
import { useOrcamento } from '../state/OrcamentoContext.jsx'
import { scrollToId } from '../hooks/useLenis.js'
import { useTilt } from '../hooks/useTilt.js'
import { prefersReducedMotion } from '../hooks/env.js'
import { IconArrow } from './ui.jsx'

gsap.registerPlugin(ScrollTrigger)

function CardProposta({ formato }) {
  const tiltRef = useTilt()
  const precoRef = useRef(null)
  const { setFormatoId } = useOrcamento()

  // Contador de 0 até o preço quando entra na tela
  useEffect(() => {
    const el = precoRef.current
    if (prefersReducedMotion()) return
    const obj = { v: 0 }
    el.textContent = brlCurto(0)
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 88%',
      once: true,
      onEnter: () =>
        gsap.to(obj, { v: formato.preco, duration: 1.4, ease: 'power3.out', onUpdate: () => (el.textContent = brlCurto(Math.round(obj.v / 10) * 10)) }),
    })
    return () => st.kill()
  }, [formato.preco])

  const escolher = () => {
    setFormatoId(formato.id)
    scrollToId('orcamento')
  }

  return (
    <div className={`proposta-slot ${formato.destaque ? 'is-featured' : ''}`}>
      <article ref={tiltRef} className="card tilt proposta">
        {formato.selo && <span className="selo">{formato.selo}</span>}
        <h3 className="proposta-nome">{formato.titulo}</h3>
        <p className="proposta-apartir">a partir de</p>
        <p className="proposta-preco" ref={precoRef}>{brlCurto(formato.preco)}</p>
        <p className="proposta-duracao">{DURACOES[0].nome}</p>
        <p className="proposta-desc">{formato.descricao}</p>
        <p className="proposta-dj">+ {DJ.nome}: {brlCurto(DJ.preco)}</p>
        <button type="button" className={`btn ${formato.destaque ? 'btn-primary' : 'btn-ghost'} btn-block`} onClick={escolher}>
          Montar orçamento <IconArrow className="ico" />
        </button>
      </article>
    </div>
  )
}

export default function Propostas() {
  const gridRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.proposta-slot', {
        y: 60,
        opacity: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.14,
        scrollTrigger: { trigger: gridRef.current, start: 'top 82%', once: true },
      })
    }, gridRef)
    return () => ctx.revert()
  }, [])

  return (
    <section className="section propostas" id="propostas" aria-labelledby="propostas-titulo">
      <div className="container">
        <header className="section-head">
          <p className="kicker gs-fade">Propostas</p>
          <h2 id="propostas-titulo" className="h2 gs-title">
            Escolha o formato <span className="grad">do seu show.</span>
          </h2>
          <p className="lead gs-fade">Todos com 2h30 de música, em blocos de 30 min tocados, com pausas curtas entre eles.</p>
        </header>

        <div className="propostas-grid" ref={gridRef}>
          {FORMATOS.map((f) => <CardProposta key={f.id} formato={f} />)}
        </div>

        <p className="nota gs-fade">{AVISO_PRECO}</p>
      </div>
    </section>
  )
}
