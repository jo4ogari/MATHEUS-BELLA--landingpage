import { useState } from 'react'
import { OrcamentoProvider } from './state/OrcamentoContext.jsx'
import { useLenis } from './hooks/useLenis.js'
import { useGlobalAnimations } from './hooks/useGlobalAnimations.js'
import Cursor from './components/Cursor.jsx'
import Hud from './components/Hud.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import QuemSomos from './components/QuemSomos.jsx'
import AoVivo from './components/AoVivo.jsx'
import Propostas from './components/Propostas.jsx'
import Orcamento from './components/Orcamento.jsx'
import ComoFunciona from './components/ComoFunciona.jsx'
import CtaFinal from './components/CtaFinal.jsx'
import Footer from './components/Footer.jsx'
import WhatsAppFloat from './components/WhatsAppFloat.jsx'

function Page() {
  const [chapter, setChapter] = useState('')
  useLenis()
  useGlobalAnimations()

  return (
    <>
      <Cursor />
      <Hud chapter={chapter} />
      <main>
        <Hero onChapter={setChapter} />
        <Marquee />
        <QuemSomos />
        <AoVivo />
        <Propostas />
        <Orcamento />
        <ComoFunciona />
        <CtaFinal />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  )
}

export default function App() {
  return (
    <OrcamentoProvider>
      <Page />
    </OrcamentoProvider>
  )
}
