import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import LazyVideo from './LazyVideo.jsx'
import { IconCheck, IconWhatsApp } from './ui.jsx'
import { useOrcamento } from '../state/OrcamentoContext.jsx'
import { prefersReducedMotion } from '../hooks/env.js'
import {
  AVISO_ESTIMATIVA, DJ, DURACOES, FORMATOS, TIPOS_EVENTO,
  brl, brlCurto, calcularTotal, getDuracao, getFormato, linkWhatsApp,
} from '../data/precos.js'
import { montarMensagem, normalizarTelefone } from '../data/mensagem.js'

// Quando a página abriu (pedido enviado rápido demais = robô).
const ABRIU_EM = Date.now()

/**
 * Manda o pedido para o servidor do site (/api/orcamento), que confere e repassa ao CRM.
 * O navegador não tem chave nenhuma. keepalive: o envio termina mesmo com o WhatsApp abrindo.
 */
function registrarPedido(pedido) {
  try {
    fetch('/api/orcamento', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...pedido, t: Date.now() - ABRIU_EM }),
      keepalive: true,
      credentials: 'omit',
    }).catch(() => {})
  } catch {
    // Se falhar, o WhatsApp abre do mesmo jeito.
  }
}

const hoje = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
function validar(formatoId, d) {
  const e = {}
  if (!formatoId) e.formato = 'Escolha um formato de show.'
  if (!d.nome.trim()) e.nome = 'Digite seu nome.'
  if (!normalizarTelefone(d.telefone)) e.telefone = 'Digite seu WhatsApp com DDD.'
  if (!d.data) e.data = 'Escolha a data do evento.'
  else if (d.data < hoje()) e.data = 'A data não pode estar no passado.'
  if (!d.cidade.trim()) e.cidade = 'Digite a cidade do evento.'
  if (!d.tipo) e.tipo = 'Escolha o tipo de evento.'
  return e
}

/** Número que anima até o novo valor. */
function TotalAnimado({ valor, className }) {
  const ref = useRef(null)
  const atual = useRef({ v: valor })
  useEffect(() => {
    const el = ref.current
    if (prefersReducedMotion()) {
      el.textContent = brl(valor)
      atual.current.v = valor
      return
    }
    const tw = gsap.to(atual.current, { v: valor, duration: 0.8, ease: 'power3.out', onUpdate: () => (el.textContent = brl(Math.round(atual.current.v))) })
    return () => tw.kill()
  }, [valor])
  return <span ref={ref} className={className} aria-live="polite">{brl(valor)}</span>
}

export default function Orcamento() {
  const { formatoId, setFormatoId, duracaoId, setDuracaoId, dj, setDj, setBarraVisivel } = useOrcamento()
  const [dados, setDados] = useState({ nome: '', telefone: '', data: '', cidade: '', tipo: '', mensagem: '', empresa: '' })
  const [erros, setErros] = useState({})
  const [tentou, setTentou] = useState(false)
  const sectionRef = useRef(null)
  const formRef = useRef(null)

  const formato = getFormato(formatoId)
  const duracao = getDuracao(duracaoId)
  const total = calcularTotal({ formatoId, duracaoId, dj })
  const passos = [!!formato, !!duracao, dj !== null]
  const feitos = passos.filter(Boolean).length

  // Barra fixa do mobile só aparece enquanto a seção está na tela
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => setBarraVisivel(e.isIntersecting), { rootMargin: '-35% 0px -35% 0px' })
    obs.observe(sectionRef.current)
    return () => {
      obs.disconnect()
      setBarraVisivel(false)
    }
  }, [setBarraVisivel])

  // Revalida ao digitar depois da primeira tentativa
  useEffect(() => {
    if (tentou) setErros(validar(formatoId, dados))
  }, [formatoId, dados, tentou])

  const set = (k) => (e) => setDados((d) => ({ ...d, [k]: e.target.value }))

  const enviar = (e) => {
    e.preventDefault()
    setTentou(true)
    const errs = validar(formatoId, dados)
    setErros(errs)
    const primeiro = Object.keys(errs)[0]
    if (primeiro) {
      const el = formRef.current.querySelector(`[data-campo="${primeiro}"]`)
      el?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'center' })
      el?.querySelector('input, select, textarea')?.focus({ preventScroll: true })
      return
    }
    const texto = montarMensagem({ formato, duracao, dj, total, dados })
    registrarPedido({
      formatoId, duracaoId, dj: !!dj,
      nome: dados.nome, telefone: dados.telefone, data: dados.data,
      cidade: dados.cidade, tipo: dados.tipo, mensagem: dados.mensagem, empresa: dados.empresa,
    })
    window.open(linkWhatsApp(texto), '_blank', 'noopener')
  }

  const erro = (k) => erros[k] && <p className="field-error" id={`erro-${k}`} role="alert">{erros[k]}</p>
  const aria = (k) => (erros[k] ? { 'aria-invalid': true, 'aria-describedby': `erro-${k}` } : {})

  return (
    <section ref={sectionRef} className="section orcamento" id="orcamento" aria-labelledby="orcamento-titulo">
      <div className="orc-bg" aria-hidden="true">
        <LazyVideo className="orc-bg-video" src="/videos/fundo-orcamento.mp4" poster="/posters/fundo-orcamento-poster.jpg" tabIndex={-1} />
        <div className="orc-bg-overlay" />
      </div>

      <div className="container">
        <header className="section-head">
          <p className="kicker gs-fade">Orçamento</p>
          <h2 id="orcamento-titulo" className="h2 gs-title">
            Monte seu <span className="grad">orçamento.</span>
          </h2>
          <p className="lead gs-fade">Escolha o formato, veja o valor na hora e finalize pelo WhatsApp.</p>
        </header>

        <div className="orc-layout">
          <form ref={formRef} className="orc-form" onSubmit={enviar} noValidate>
            <ol className="steps" aria-label="Passos do orçamento">
              {['Formato', 'Duração', 'Som'].map((s, i) => (
                <li key={s} className={`step ${passos[i] ? 'is-done' : ''}`}>
                  <span className="step-dot">{passos[i] ? <IconCheck className="ico" /> : i + 1}</span>
                  <span className="step-label">{s}</span>
                </li>
              ))}
              <li className="steps-line" role="presentation" aria-hidden="true">
                <span style={{ transform: `scaleX(${(feitos - 1) / 2})` }} />
              </li>
            </ol>

            <fieldset className="orc-step" data-campo="formato">
              <legend><span className="legend-num">1</span> Formato</legend>
              <div className="opcoes opcoes-3">
                {FORMATOS.map((f) => (
                  <label key={f.id} className={`opcao ${formatoId === f.id ? 'is-on' : ''}`}>
                    <input type="radio" name="formato" value={f.id} checked={formatoId === f.id} onChange={() => setFormatoId(f.id)} />
                    <span className="opcao-check" aria-hidden="true"><IconCheck className="ico" /></span>
                    <span className="opcao-nome">{f.nome}</span>
                    <span className="opcao-preco">{brlCurto(f.preco)}</span>
                  </label>
                ))}
              </div>
              {erro('formato')}
            </fieldset>

            <fieldset className="orc-step">
              <legend><span className="legend-num">2</span> Duração</legend>
              <div className="opcoes">
                {DURACOES.map((d) => (
                  <label key={d.id} className={`opcao opcao-wide ${duracaoId === d.id ? 'is-on' : ''}`}>
                    <input type="radio" name="duracao" value={d.id} checked={duracaoId === d.id} onChange={() => setDuracaoId(d.id)} />
                    <span className="opcao-check" aria-hidden="true"><IconCheck className="ico" /></span>
                    <span className="opcao-nome">{d.nome}</span>
                    <span className="opcao-sub">{d.detalhe}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset className="orc-step">
              <legend><span className="legend-num">3</span> DJ simples (alugar som)</legend>
              <div className="opcoes opcoes-2">
                <label className={`opcao ${dj === true ? 'is-on' : ''}`}>
                  <input type="radio" name="dj" checked={dj === true} onChange={() => setDj(true)} />
                  <span className="opcao-check" aria-hidden="true"><IconCheck className="ico" /></span>
                  <span className="opcao-nome">Sim, quero DJ simples</span>
                  <span className="opcao-preco">+ {brlCurto(DJ.preco)}</span>
                </label>
                <label className={`opcao ${dj === false ? 'is-on' : ''}`}>
                  <input type="radio" name="dj" checked={dj === false} onChange={() => setDj(false)} />
                  <span className="opcao-check" aria-hidden="true"><IconCheck className="ico" /></span>
                  <span className="opcao-nome">Não preciso</span>
                </label>
              </div>
            </fieldset>

            <fieldset className="orc-step">
              <legend><span className="legend-num">✦</span> Dados do evento</legend>
              <div className="campos">
                <div className="campo" data-campo="nome">
                  <label htmlFor="f-nome">Nome*</label>
                  <input id="f-nome" type="text" maxLength={120} autoComplete="name" value={dados.nome} onChange={set('nome')} placeholder="Seu nome" {...aria('nome')} />
                  {erro('nome')}
                </div>
                <div className="campo" data-campo="telefone">
                  <label htmlFor="f-tel">WhatsApp*</label>
                  <input id="f-tel" type="tel" inputMode="tel" autoComplete="tel-national" maxLength={20} value={dados.telefone} onChange={set('telefone')} placeholder="(16) 99999-9999" {...aria('telefone')} />
                  {erro('telefone')}
                </div>
                <div className="campo" data-campo="data">
                  <label htmlFor="f-data">Data do evento*</label>
                  <input id="f-data" type="date" min={hoje()} value={dados.data} onChange={set('data')} {...aria('data')} />
                  {erro('data')}
                </div>
                <div className="campo" data-campo="cidade">
                  <label htmlFor="f-cidade">Cidade*</label>
                  <input id="f-cidade" type="text" maxLength={120} autoComplete="address-level2" value={dados.cidade} onChange={set('cidade')} placeholder="Ribeirão Preto" {...aria('cidade')} />
                  {erro('cidade')}
                </div>
                <div className="campo" data-campo="tipo">
                  <label htmlFor="f-tipo">Tipo de evento*</label>
                  <select id="f-tipo" value={dados.tipo} onChange={set('tipo')} {...aria('tipo')}>
                    <option value="" disabled>Selecione</option>
                    {TIPOS_EVENTO.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  {erro('tipo')}
                </div>
                {/* Isca para robôs: pessoas não veem este campo. Se vier preenchido, o pedido é ignorado. */}
                <div className="campo-isca" aria-hidden="true">
                  <label htmlFor="mb-hp-campo">Não preencha</label>
                  <input id="mb-hp-campo" type="text" name="mb_hp_campo" tabIndex={-1} autoComplete="new-password" data-lpignore="true" data-1p-ignore="true" data-form-type="other" value={dados.empresa} onChange={set('empresa')} />
                </div>
                <div className="campo campo-full">
                  <label htmlFor="f-msg">Mensagem <span className="opcional">(opcional)</span></label>
                  <textarea id="f-msg" rows="3" maxLength={1000} value={dados.mensagem} onChange={set('mensagem')} placeholder="Horário, local, número de convidados..." />
                </div>
              </div>
            </fieldset>
          </form>

          <aside className="resumo" aria-label="Resumo do orçamento">
            <p className="kicker">Resumo</p>
            <dl className="resumo-lista">
              <div><dt>Formato</dt><dd>{formato ? <>{formato.nome}<span>{brl(formato.preco)}</span></> : <em>Escolha um formato</em>}</dd></div>
              <div><dt>Duração</dt><dd>{duracao.nome}<span>blocos de 30 min</span></dd></div>
              <div><dt>DJ simples</dt><dd>{dj ? <>Sim<span>+ {brl(DJ.preco)}</span></> : '—'}</dd></div>
            </dl>
            <div className="resumo-total">
              <span>Total estimado</span>
              <TotalAnimado valor={total} className="resumo-valor" />
            </div>
            <p className="resumo-aviso">{AVISO_ESTIMATIVA}</p>
            <button type="button" className="btn btn-primary btn-block btn-lg btn-magnetic" onClick={() => formRef.current.requestSubmit()}>
              <IconWhatsApp className="ico" /> Finalizar no WhatsApp
            </button>
          </aside>
        </div>
      </div>

      {/* Mobile: barra fixa com o total */}
      <MobileBar total={total} onSubmit={() => formRef.current.requestSubmit()} />
    </section>
  )
}

function MobileBar({ total, onSubmit }) {
  const { barraVisivel } = useOrcamento()
  return (
    <div className={`orc-bar ${barraVisivel ? 'is-on' : ''}`} aria-hidden={!barraVisivel}>
      <div className="orc-bar-total">
        <span>Total estimado</span>
        <TotalAnimado valor={total} className="orc-bar-valor" />
      </div>
      <button type="button" className="btn btn-primary" onClick={onSubmit} tabIndex={barraVisivel ? 0 : -1}>
        <IconWhatsApp className="ico" /> Finalizar
      </button>
    </div>
  )
}
