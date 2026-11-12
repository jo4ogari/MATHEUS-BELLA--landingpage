import { useEffect, useState } from 'react'
import { motion, useScroll } from 'framer-motion'
import { AnchorLink } from './ui.jsx'

export default function Hud({ chapter }) {
  const { scrollYProgress } = useScroll()
  const [solid, setSolid] = useState(false)

  useEffect(() => {
    const check = () => {
      const journey = document.querySelector('.journey')
      const end = journey ? journey.offsetTop + journey.offsetHeight - window.innerHeight - 10 : 40
      setSolid(window.scrollY > end)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [])

  return (
    <>
      <motion.div className="progress-bar" style={{ scaleX: scrollYProgress }} aria-hidden="true" />
      <header className={`hud ${solid ? 'is-solid' : ''}`}>
        <a href="#topo" className="hud-logo" aria-label="Matheus & Bella — voltar ao topo" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0 }) }}>
          <img src="/logo.png" alt="Matheus & Bella" width="56" height="32" />
        </a>
        <span className={`hud-chapter ${chapter && !solid ? 'is-on' : ''}`} aria-hidden={solid || undefined}>
          {solid ? '' : chapter}
        </span>
        <AnchorLink to="propostas" className="btn btn-primary btn-sm">
          Orçamento
        </AnchorLink>
      </header>
    </>
  )
}
