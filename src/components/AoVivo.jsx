import { useRef, useState } from 'react'
import LazyVideo from './LazyVideo.jsx'
import { IconSound } from './ui.jsx'

const VIDEOS = [
  { src: '/videos/ao-vivo.mp4', poster: '/posters/ao-vivo-poster.jpg' },
  { src: '/videos/ao-vivo-2.mp4', poster: '/posters/ao-vivo-2-poster.jpg' },
  { src: '/videos/ao-vivo-3.mp4', poster: '/posters/ao-vivo-3-poster.jpg' },
]

const DESTAQUES = [
  { t: 'Repertório pra todas as idades', d: null },
  { t: 'Animação do começo ao fim', d: null },
  { t: 'Som e estrutura opcionais', d: 'DJ simples (alugar som) por + R$ 500.' },
]

export default function AoVivo() {
  const videoRef = useRef(null)
  const [comSom, setComSom] = useState(false)
  const [atual, setAtual] = useState(0)

  const trocarVideo = (i) => {
    if (i === atual) return
    setAtual(i)
    // O vídeo novo começa sem som e já tocando (a seção está na tela)
    setComSom(false)
    requestAnimationFrame(() => {
      const v = videoRef.current
      if (v) {
        v.muted = true
        v.play().catch(() => {})
      }
    })
  }

  const alternarSom = () => {
    const v = videoRef.current
    if (!v) return
    v.muted = !v.muted
    if (!v.muted) v.play().catch(() => {})
    setComSom(!v.muted)
  }

  return (
    <section className="section aovivo" id="ao-vivo" aria-labelledby="aovivo-titulo">
      <div className="container aovivo-grid">
        <div className="aovivo-text">
          <p className="kicker gs-fade">Ao vivo</p>
          <h2 id="aovivo-titulo" className="h2 gs-title">
            Assim é um <span className="grad">show nosso.</span>
          </h2>
          <p className="lead gs-fade">Gravado ao vivo. Sem filtro, sem playback.</p>
          <ul className="destaques">
            {DESTAQUES.map((x) => (
              <li key={x.t} className="destaque gs-fade">
                <span className="destaque-ico" aria-hidden="true">✦</span>
                <div>
                  <strong>{x.t}</strong>
                  {x.d && <span>{x.d}</span>}
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="phone-wrap gs-parallax" data-parallax="60">
          <div className="phone">
            <LazyVideo
              ref={videoRef}
              className="phone-video"
              key={VIDEOS[atual].src}
              src={VIDEOS[atual].src}
              poster={VIDEOS[atual].poster}
              aria-label={`Vídeo ${atual + 1} de ${VIDEOS.length} de um show real de Matheus e Bella`}
              onVisibleChange={(vis) => {
                // Ao sair da tela, volta ao mudo para nunca tocar som sem querer
                if (!vis && videoRef.current && !videoRef.current.muted) {
                  videoRef.current.muted = true
                  setComSom(false)
                }
              }}
            />
            <button type="button" className="sound-btn" onClick={alternarSom} aria-label={comSom ? 'Desligar som do vídeo' : 'Ligar som do vídeo'} aria-pressed={comSom}>
              <IconSound on={comSom} className="ico" />
            </button>
            <span className="live-badge"><i /> Ao vivo</span>
          </div>
          <div className="video-switch" role="group" aria-label="Escolher vídeo do show">
            {VIDEOS.map((v, i) => (
              <button
                key={v.src}
                type="button"
                className={`video-thumb ${i === atual ? 'is-on' : ''}`}
                onClick={() => trocarVideo(i)}
                aria-pressed={i === atual}
                aria-label={`Ver vídeo ${i + 1}`}
              >
                <img src={v.poster} alt="" loading="lazy" decoding="async" />
                <span>{i + 1}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
