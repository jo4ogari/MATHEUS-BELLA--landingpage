import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'

/**
 * Vídeo que só baixa quando chega perto da tela (preload="none")
 * e só toca enquanto está visível. Sempre muted (sem som automático).
 */
const LazyVideo = forwardRef(function LazyVideo({ src, poster, className, loop = true, onVisibleChange, ...rest }, outerRef) {
  const ref = useRef(null)
  const [near, setNear] = useState(false)
  const onVisRef = useRef(onVisibleChange)
  onVisRef.current = onVisibleChange
  useImperativeHandle(outerRef, () => ref.current)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const nearObs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setNear(true)
          nearObs.disconnect()
        }
      },
      { rootMargin: '600px 0px' }
    )
    const visObs = new IntersectionObserver(
      ([e]) => {
        onVisRef.current?.(e.isIntersecting)
        if (e.isIntersecting) el.play().catch(() => {})
        else el.pause()
      },
      { threshold: 0.25 }
    )
    nearObs.observe(el)
    visObs.observe(el)
    return () => {
      nearObs.disconnect()
      visObs.disconnect()
    }
  }, [])

  // Quando a fonte é ligada e o vídeo já está na tela, começa a tocar
  useEffect(() => {
    const el = ref.current
    if (!near || !el) return
    const r = el.getBoundingClientRect()
    if (r.top < window.innerHeight && r.bottom > 0) el.play().catch(() => {})
  }, [near])

  return (
    <video
      ref={ref}
      className={className}
      poster={poster}
      src={near ? src : undefined}
      muted
      loop={loop}
      playsInline
      preload="none"
      {...rest}
    />
  )
})

export default LazyVideo
