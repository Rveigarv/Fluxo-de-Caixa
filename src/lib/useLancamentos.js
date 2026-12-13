import { useEffect, useState } from 'react'
import { lancamentosExemplo } from '../data/exemplo'

const CHAVE = 'fluxo-de-caixa:lancamentos'

function carregar() {
  try {
    const salvo = localStorage.getItem(CHAVE)
    if (salvo) return JSON.parse(salvo)
  } catch {
    // Dado corrompido ou localStorage bloqueado: começa com o exemplo.
  }
  return lancamentosExemplo()
}

// Lista de lançamentos guardada no navegador, com as operações de cadastro.
export function useLancamentos() {
  const [lancamentos, setLancamentos] = useState(carregar)

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(lancamentos))
    } catch {
      // Sem localStorage o app funciona normalmente, só não guarda ao recarregar.
    }
  }, [lancamentos])

  return {
    lancamentos,
    salvar(lancamento) {
      setLancamentos(lista =>
        lancamento.id
          ? lista.map(l => (l.id === lancamento.id ? lancamento : l))
          : [...lista, { ...lancamento, id: crypto.randomUUID() }],
      )
    },
    excluir(id) {
      setLancamentos(lista => lista.filter(l => l.id !== id))
    },
    restaurarExemplo() {
      setLancamentos(lancamentosExemplo())
    },
  }
}
