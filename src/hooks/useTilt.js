import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { isFinePointer, prefersReducedMotion } from './env.js'

/**
 * Hover 3D (só desktop): inclina até ±5°, scale 0.982 e move o brilho (--mx/--my).
 * Uso: const ref = useTilt(); <div ref={ref} className="tilt">
 */
export function useTilt() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !isFinePointer() || prefersReducedMotion()) return
    gsap.set(el, { transformPerspective: 750 })
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      el.style.setProperty('--mx', `${x * 100}%`)
      el.style.setProperty('--my', `${y * 100}%`)
      gsap.to(el, { rotationY: (x - 0.5) * 10, rotationX: (0.5 - y) * 10, scale: 0.982, duration: 0.4, ease: 'power2.out', overwrite: 'auto' })
    }
    const leave = () => gsap.to(el, { rotationX: 0, rotationY: 0, scale: 1, duration: 1.2, ease: 'elastic.out(1, 0.55)', overwrite: 'auto' })
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])
  return ref
}

/** Botões magnéticos (.btn-magnetic): seguem o mouse até 8px e voltam com elastic. */
export function attachMagnetic(root = document) {
  if (!isFinePointer() || prefersReducedMotion()) return () => {}
  const cleanups = []
  root.querySelectorAll('.btn-magnetic').forEach((el) => {
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const dx = ((e.clientX - r.left) / r.width - 0.5) * 16
      const dy = ((e.clientY - r.top) / r.height - 0.5) * 16
      gsap.to(el, { x: dx, y: dy, duration: 0.3, ease: 'power2.out', overwrite: 'auto' })
    }
    const leave = () => gsap.to(el, { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)', overwrite: 'auto' })
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    cleanups.push(() => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    })
  })
  return () => cleanups.forEach((c) => c())
}
