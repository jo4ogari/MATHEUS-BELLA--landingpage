import { useEffect } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { prefersReducedMotion } from './env.js'
import { attachMagnetic } from './useTilt.js'

gsap.registerPlugin(ScrollTrigger, SplitText)

/** Animações por classe: .gs-title, .gs-fade, .gs-parallax e botões magnéticos. */
export function useGlobalAnimations() {
  useEffect(() => {
    const reduced = prefersReducedMotion()
    const detachMagnetic = attachMagnetic()
    if (reduced) return detachMagnetic

    let ctx
    let cancelled = false
    const refresh = () => ScrollTrigger.refresh()

    document.fonts.ready.then(() => {
      if (cancelled) return
      ctx = gsap.context(() => {
        gsap.utils.toArray('.gs-title').forEach((el) => {
          const split = SplitText.create(el, { type: 'chars,words', mask: 'words', charsClass: 'char', wordsClass: 'word' })
          gsap.from(split.chars, {
            yPercent: 120,
            rotate: 6,
            opacity: 0,
            stagger: 0.025,
            duration: 0.9,
            ease: 'power4.out',
            scrollTrigger: { trigger: el, start: 'top 82%', once: true },
          })
        })

        gsap.utils.toArray('.gs-fade').forEach((el) => {
          gsap.from(el, {
            y: 34,
            opacity: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 86%', once: true },
          })
        })

        gsap.utils.toArray('.gs-parallax').forEach((el) => {
          const amount = Number(el.dataset.parallax || 60)
          gsap.fromTo(el, { y: amount }, { y: -amount, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: 1 } })
        })
      })
      refresh()
    })

    // Recalcula posições quando vídeos/imagens terminam de carregar
    window.addEventListener('load', refresh)
    let t
    let lastH = document.body.scrollHeight
    const ro = new ResizeObserver(() => {
      if (document.body.scrollHeight === lastH) return
      lastH = document.body.scrollHeight
      clearTimeout(t)
      t = setTimeout(refresh, 200)
    })
    ro.observe(document.body)

    return () => {
      cancelled = true
      window.removeEventListener('load', refresh)
      ro.disconnect()
      ctx?.revert()
      detachMagnetic()
    }
  }, [])
}
