import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import LazyVideo from './LazyVideo.jsx'
import { useTilt } from '../hooks/useTilt.js'
import { prefersReducedMotion } from '../hooks/env.js'
import { APRESENTACAO, APRESENTACAO_EH_PLACEHOLDER } from '../data/textos.js'

gsap.registerPlugin(ScrollTrigger)

function FotoCard({ src, alt, legenda }) {
  const ref = useTilt()
  return (
    <figure ref={ref} className="card tilt foto-card gs-fade">
      <img src={src} alt={alt} width="1365" height="2048" loading="lazy" decoding="async" />
      <figcaption>{legenda}</figcaption>
    </figure>
  )
}

export default function QuemSomos() {
  const revealRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        revealRef.current,
        { clipPath: 'inset(0 0 100% 0)' },
        { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'power4.inOut', scrollTrigger: { trigger: revealRef.current, start: 'top 80%', once: true } }
      )
    })
    return () => ctx.revert()
  }, [])

  return (
    <section className="section quem" id="quem-somos" aria-labelledby="quem-titulo">
      <div className="container quem-grid">
        <div className="quem-media gs-parallax" data-parallax="40">
          <div className="rings" aria-hidden="true">
            <span /><span /><span />
          </div>
          <div ref={revealRef} className="quem-video-card">
            <LazyVideo
              className="quem-video"
              src="/videos/dupla-viva.mp4"
              poster="/posters/dupla-viva-poster.jpg"
              aria-label="Matheus e Bella sob luz neon roxa e rosa"
            />
          </div>
        </div>

        <div className="quem-text">
          <p className="kicker gs-fade">Quem somos</p>
          <h2 id="quem-titulo" className="h2 gs-title">
            A dupla que faz <span className="grad">a festa acontecer.</span>
          </h2>
          <p className={`lead gs-fade ${APRESENTACAO_EH_PLACEHOLDER ? 'placeholder' : ''}`}>{APRESENTACAO}</p>

          <div className="fotos-duo">
            <FotoCard src="/fotos/bella1.webp" alt="Bella, vocalista da dupla, com vestido preto brilhante" legenda={<><strong>Bella</strong> — voz</>} />
            <FotoCard src="/fotos/matheus2.webp" alt="Matheus, vocalista e violonista da dupla, com camisa de paetês" legenda={<><strong>Matheus</strong> — voz e violão</>} />
          </div>
        </div>
      </div>
    </section>
  )
}
