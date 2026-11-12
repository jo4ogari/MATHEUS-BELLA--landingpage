import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useTilt } from '../hooks/useTilt.js'
import { prefersReducedMotion } from '../hooks/env.js'

gsap.registerPlugin(ScrollTrigger)

const PASSOS = [
  { n: '01', t: 'Escolha o formato', d: 'Voz e violão, com baterista ou banda completa.' },
  { n: '02', t: 'Monte o orçamento', d: 'Veja o valor estimado na hora.' },
  { n: '03', t: 'Confirme no WhatsApp', d: 'A gente responde e confirma a sua data.' },
]

function Passo({ p }) {
  const ref = useTilt()
  return (
    <li className="cf-slot">
      <article ref={ref} className="card tilt cf-card">
        <span className="cf-num" aria-hidden="true">{p.n}</span>
        <h3 className="cf-title">{p.t}</h3>
        <p className="cf-desc">{p.d}</p>
      </article>
    </li>
  )
}

export default function ComoFunciona() {
  const listRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('.cf-slot', {
        y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.14,
        scrollTrigger: { trigger: listRef.current, start: 'top 82%', once: true },
      })
      gsap.fromTo('.cf-line', { '--p': 0 }, {
        '--p': 1, ease: 'none',
        scrollTrigger: { trigger: listRef.current, start: 'top 75%', end: 'bottom 55%', scrub: true },
      })
    }, listRef)
    return () => ctx.revert()
  }, [])

  return (
    <section className="section como" id="como-funciona" aria-labelledby="como-titulo">
      <div className="container">
        <header className="section-head">
          <p className="kicker gs-fade">Como funciona</p>
          <h2 id="como-titulo" className="h2 gs-title">
            Contratar é <span className="grad">simples.</span>
          </h2>
        </header>
        <ol className="cf-list" ref={listRef}>
          <li className="cf-line" role="presentation" aria-hidden="true" />
          {PASSOS.map((p) => <Passo key={p.n} p={p} />)}
        </ol>
      </div>
    </section>
  )
}
