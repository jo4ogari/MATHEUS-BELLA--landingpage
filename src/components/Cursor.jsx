import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { isFinePointer, prefersReducedMotion } from '../hooks/env.js'

const HOVER = 'a, button, label, select, input, textarea, .card, [data-cursor]'

export default function Cursor() {
  const [enabled] = useState(() => isFinePointer() && !prefersReducedMotion())
  const dot = useRef(null)
  const ring = useRef(null)

  useEffect(() => {
    if (!enabled) return
    document.documentElement.classList.add('has-cursor')
    const dx = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' })
    const dy = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' })
    const rx = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3.out' })
    const ry = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3.out' })
    let shown = false
    const move = (e) => {
      if (!shown) {
        shown = true
        gsap.set([dot.current, ring.current], { x: e.clientX, y: e.clientY, opacity: 1 })
      }
      dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY)
    }
    const over = (e) => ring.current.classList.toggle('is-hover', !!e.target.closest?.(HOVER))
    const leave = () => { shown = false; gsap.to([dot.current, ring.current], { opacity: 0, duration: 0.2 }) }
    window.addEventListener('pointermove', move)
    document.addEventListener('pointerover', over)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.removeEventListener('pointerover', over)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [enabled])

  if (!enabled) return null
  return (
    <>
      <div ref={ring} className="cursor-ring" aria-hidden="true" />
      <div ref={dot} className="cursor-dot" aria-hidden="true" />
    </>
  )
}
