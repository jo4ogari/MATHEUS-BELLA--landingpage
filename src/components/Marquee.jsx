const ITENS = ['Matheus & Bella', 'Ao vivo', 'Ribeirão Preto e região', 'Aniversários', 'Casamentos', 'Bares', 'Confraternizações']

function Faixa({ variante }) {
  const grupo = (hidden) => (
    <div className="marquee-group" aria-hidden={hidden || undefined}>
      {ITENS.map((t) => (
        <span key={t}>
          {t} <i className="marquee-star">✦</i>
        </span>
      ))}
    </div>
  )
  return (
    <div className={`marquee marquee-${variante}`}>
      <div className="marquee-track">
        {grupo(false)}
        {grupo(true)}
      </div>
    </div>
  )
}

export default function Marquee() {
  return (
    <div className="marquee-wrap">
      <Faixa variante="solid" />
      <Faixa variante="outline" />
    </div>
  )
}
