import { createContext, useContext, useMemo, useState } from 'react'
import { DURACOES } from '../data/precos.js'

const Ctx = createContext(null)

export function OrcamentoProvider({ children }) {
  const [formatoId, setFormatoId] = useState(null)
  const [duracaoId, setDuracaoId] = useState(DURACOES[0].id)
  const [dj, setDj] = useState(null) // null = ainda não escolheu
  const [barraVisivel, setBarraVisivel] = useState(false)

  const value = useMemo(
    () => ({ formatoId, setFormatoId, duracaoId, setDuracaoId, dj, setDj, barraVisivel, setBarraVisivel }),
    [formatoId, duracaoId, dj, barraVisivel]
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useOrcamento = () => useContext(Ctx)
