import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from './env.js'

gsap.registerPlugin(ScrollTrigger)

let lenis = null

export function useLenis() {
  useEffect(() => {
    if (prefersReducedMotion()) return
    lenis = new Lenis({ lerp: 0.08, wheelMultiplier: 0.8, syncTouch: false })
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (time) => lenis?.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(tick)
      lenis?.destroy()
      lenis = null
    }
  }, [])
}

const hudOffset = () => -((document.querySelector('.hud')?.offsetHeight || 64) + 8)

/** Rola até um id descontando a altura do HUD. */
export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) {
    lenis.scrollTo(el, { offset: hudOffset(), duration: 1.4 })
  } else {
    const top = el.getBoundingClientRect().top + window.scrollY + hudOffset()
    window.scrollTo({ top, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }
}
