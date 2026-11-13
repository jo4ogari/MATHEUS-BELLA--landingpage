import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'framer-motion'
import { AnchorLink, IconArrow, IconWhatsApp } from './ui.jsx'
import { linkWhatsApp } from '../data/precos.js'
import { MENSAGEM_WHATSAPP_SIMPLES } from '../data/textos.js'
import { prefersReducedMotion } from '../hooks/env.js'

const BLOCOS = [
  {
    faixa: [0.18, 0.42],
    lado: 'left',
    num: '01',
    rotulo: 'A dupla',
    titulo: (<>Duas vozes.<br /><span className="grad">Uma festa.</span></>),
    texto: 'Matheus e Bella levam o show ao vivo pro seu evento, do primeiro brinde à última música.',
    tags: [],
  },
  {
    faixa: [0.42, 0.66],
    lado: 'right',
    num: '02',
    rotulo: 'O show',
    titulo: (<><span className="grad">2h30</span> de<br />música ao vivo.</>),
    texto: 'Em blocos de 30 minutos tocados, com pausas curtas entre eles.',
    tags: ['2h30', 'Blocos de 30 min', 'Ou sem pausas'],
  },
  {
    faixa: [0.66, 0.86],
    lado: 'left',
    num: '03',
    rotulo: 'Seu evento',
    titulo: (<>Do voz e violão<br />à <span className="grad">banda completa.</span></>),
    texto: 'Aniversário, casamento, bar, confraternização. A partir de R$ 600.',
    tags: ['Ribeirão Preto e região'],
  },
]

const capituloDe = (p) => (p >= 0.66 ? 'Seu evento' : p >= 0.42 ? 'O show' : p >= 0.18 ? 'A dupla' : '')

const usePortrait = () => {
  const [portrait, setPortrait] = useState(() => window.matchMedia('(orientation: portrait)').matches)
  useEffect(() => {
    const m = window.matchMedia('(orientation: portrait)')
    const on = (e) => setPortrait(e.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return portrait
}

function Abertura({ style }) {
  return (
    <motion.div className="hero-open" style={style}>
      <p className="kicker hero-kicker">Ribeirão Preto e região</p>
      <h1 className="hero-title">Matheus &amp; Bella</h1>
      <p className="hero-sub">Música ao vivo pro seu evento.</p>
    </motion.div>
  )
}

function CtaHero({ style }) {
  return (
    <motion.div className="hero-cta" style={style}>
      <AnchorLink to="propostas" className="btn btn-primary btn-lg btn-magnetic">
        Montar meu orçamento <IconArrow className="ico" />
      </AnchorLink>
      <a className="link-sec" href={linkWhatsApp(MENSAGEM_WHATSAPP_SIMPLES)} target="_blank" rel="noopener noreferrer">
        <IconWhatsApp className="ico" /> Falar no WhatsApp
      </a>
    </motion.div>
  )
}

function Bloco({ bloco, progress }) {
  const [a, b] = bloco.faixa
  const w = b - a
  const opacity = useTransform(progress, [a, a + w * 0.22, b - w * 0.18, b], [0, 1, 1, 0])
  const y = useTransform(progress, [a, a + w * 0.22], [50, 0])
  const visibility = useTransform(opacity, (o) => (o < 0.01 ? 'hidden' : 'visible'))
  return (
    <motion.article className={`hero-block side-${bloco.lado}`} style={{ opacity, y, visibility }}>
      <p className="kicker"><span className="kicker-num">{bloco.num}</span> / {bloco.rotulo}</p>
      <h2 className="hero-block-title">{bloco.titulo}</h2>
      <p className="hero-block-text">{bloco.texto}</p>
      {bloco.tags.length > 0 && (
        <ul className="tags">
          {bloco.tags.map((t) => <li key={t} className="tag">{t}</li>)}
        </ul>
      )}
    </motion.article>
  )
}

/** Versão estática para prefers-reduced-motion: palco aceso + texto parado. */
function HeroEstatico({ portrait }) {
  return (
    <section className="journey journey-static" id="topo">
      <div className="journey-sticky">
        <img className="hero-video" src={portrait ? '/posters/hero-mobile-final.jpg' : '/posters/hero-desktop-final.jpg'} alt="Palco iluminado em roxo e rosa com o logo M&B em neon" />
        <div className="hero-shade" />
        <Abertura />
        <CtaHero />
      </div>
    </section>
  )
}

export default function Hero({ onChapter }) {
  const portrait = usePortrait()
  const [reduced] = useState(prefersReducedMotion)
  if (reduced) return <HeroEstatico portrait={portrait} />
  return <HeroScroll portrait={portrait} onChapter={onChapter} />
}

function HeroScroll({ portrait, onChapter }) {
  const sectionRef = useRef(null)
  const videoRef = useRef(null)

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const progress = useSpring(scrollYProgress, { stiffness: 64, damping: 24, mass: 0.5 })

  // Rótulo do HUD acompanha o capítulo
  const lastChapter = useRef('')
  useMotionValueEvent(progress, 'change', (p) => {
    const c = capituloDe(p)
    if (c !== lastChapter.current) {
      lastChapter.current = c
      onChapter?.(c)
    }
  })

  // Vídeo segue o scroll (todo frame é keyframe, então o seek é leve)
  useEffect(() => {
    let raf
    const loop = () => {
      const v = videoRef.current
      if (v && v.readyState >= 2 && v.duration && !v.seeking) {
        const alvo = Math.min(progress.get() * v.duration, v.duration - 0.04)
        const diff = alvo - v.currentTime
        if (Math.abs(diff) > 0.01) v.currentTime += diff * 0.15
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [progress])

  // iOS: precisa de um play() disparado por gesto para liberar o seek
  useEffect(() => {
    const unlock = () => {
      const v = videoRef.current
      if (!v) return
      const p = v.play()
      if (p) p.then(() => v.pause()).catch(() => {})
      window.removeEventListener('touchstart', unlock)
      window.removeEventListener('scroll', unlock)
    }
    window.addEventListener('touchstart', unlock, { passive: true })
    window.addEventListener('scroll', unlock, { passive: true })
    return () => {
      window.removeEventListener('touchstart', unlock)
      window.removeEventListener('scroll', unlock)
    }
  }, [])

  // Abertura: some entre 4% e 14%
  const openOpacity = useTransform(progress, [0.04, 0.14], [1, 0])
  const openScale = useTransform(progress, [0.04, 0.14], [1, 1.12])
  const openFilter = useTransform(progress, [0.04, 0.14], ['blur(0px)', 'blur(8px)'])
  const openVis = useTransform(openOpacity, (o) => (o < 0.01 ? 'hidden' : 'visible'))

  // "Role para dar o play": some entre 0 e 4%
  const hintOpacity = useTransform(progress, [0, 0.04], [1, 0])

  // CTA final: 0.88 → 0.97
  const ctaOpacity = useTransform(progress, [0.88, 0.97], [0, 1])
  const ctaY = useTransform(progress, [0.88, 0.97], [40, 0])
  const ctaPointer = useTransform(ctaOpacity, (o) => (o > 0.5 ? 'auto' : 'none'))
  const ctaVis = useTransform(ctaOpacity, (o) => (o < 0.01 ? 'hidden' : 'visible'))
  const shadeEnd = useTransform(progress, [0.8, 0.97], [0, 1])

  const src = portrait ? '/videos/hero-mobile.mp4' : '/videos/hero-desktop.mp4'
  const poster = portrait ? '/posters/hero-mobile-poster.jpg' : '/posters/hero-desktop-poster.jpg'

  return (
    <section ref={sectionRef} className="journey" id="topo" aria-label="Apresentação">
      <div className="journey-sticky">
        <video key={src} ref={videoRef} className="hero-video" src={src} poster={poster} muted playsInline preload="auto" aria-hidden="true" />
        <div className="hero-shade" />
        <motion.div className="hero-shade-end" style={{ opacity: shadeEnd }} />

        <Abertura style={{ opacity: openOpacity, scale: openScale, filter: openFilter, visibility: openVis }} />

        {BLOCOS.map((b) => <Bloco key={b.num} bloco={b} progress={progress} />)}

        <CtaHero style={{ opacity: ctaOpacity, y: ctaY, pointerEvents: ctaPointer, visibility: ctaVis }} />

        <motion.div className="scroll-hint" style={{ opacity: hintOpacity }} aria-hidden="true">
          <span className="scroll-hint-inner">
            <span className="scroll-hint-line" />
            Role para dar o play
          </span>
        </motion.div>
      </div>
    </section>
  )
}
