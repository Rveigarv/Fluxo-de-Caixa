import { useMemo, useState } from 'react'
import { useLancamentos } from './lib/useLancamentos'
import { doMes, historico } from './lib/financas'
import { mesAtual, nomeDoMes, somarMeses } from './lib/meses'
import Resultado from './components/Resultado'
import Cascata from './components/Cascata'
import Historico from './components/Historico'
import Lancamentos from './components/Lancamentos'
import LancamentoDialog from './components/LancamentoDialog'

export default function App() {
  const { lancamentos, salvar, excluir, restaurarExemplo } = useLancamentos()
  // ?mes=2026-11 no endereço abre direto aquele mês, e o endereço acompanha o mês escolhido.
  const [mes, setMesEstado] = useState(() => {
    const doEndereco = new URLSearchParams(location.search).get('mes')
    return /^\d{4}-(0[1-9]|1[0-2])$/.test(doEndereco ?? '') && doEndereco <= mesAtual() ? doEndereco : mesAtual()
  })

  function setMes(novo) {
    setMesEstado(novo)
    history.replaceState(null, '', novo === mesAtual() ? location.pathname : `?mes=${novo}`)
  }
  const [editando, setEditando] = useState(null) // null = fechado, {} = novo lançamento

  const doMesAtual = useMemo(() => doMes(lancamentos, mes), [lancamentos, mes])
  // O histórico fica parado nos últimos seis meses enquanto o mês escolhido estiver neles,
  // para as barras não mudarem de lugar a cada clique.
  const meses = useMemo(() => {
    const fim = mes > somarMeses(mesAtual(), -6) ? mesAtual() : mes
    return historico(lancamentos, fim)
  }, [lancamentos, mes])
  const anterior = useMemo(() => historico(lancamentos, mes, 2)[0], [lancamentos, mes])

  function recomecar() {
    if (confirm('Apagar seus lançamentos e carregar o exemplo de novo?')) {
      restaurarExemplo()
      setMes(mesAtual())
    }
  }

  return (
    <div className="pagina">
      <header className="topo">
        <span className="marca">Saldo</span>

        <nav className="seletor-mes" aria-label="Escolher mês">
          <button className="icone" onClick={() => setMes(somarMeses(mes, -1))} aria-label="Mês anterior">‹</button>
          <span aria-live="polite">{nomeDoMes(mes)}</span>
          <button
            className="icone"
            onClick={() => setMes(somarMeses(mes, 1))}
            disabled={mes >= mesAtual()}
            aria-label="Próximo mês"
          >
            ›
          </button>
        </nav>

        <button className="principal" onClick={() => setEditando({})}>Novo lançamento</button>
      </header>

      <main>
        <Resultado mes={mes} lancamentos={doMesAtual} anterior={anterior} />

        <div className="graficos">
          <Cascata mes={mes} lancamentos={doMesAtual} />
          <Historico meses={meses} selecionado={mes} onSelecionar={setMes} />
        </div>

        <Lancamentos mes={mes} lancamentos={doMesAtual} onEditar={setEditando} onNovo={() => setEditando({})} />
      </main>

      <footer className="rodape">
        <p>Demonstração com os números de uma padaria fictícia. O que você lançar fica salvo só neste navegador.</p>
        <button className="texto" onClick={recomecar}>Voltar ao exemplo</button>
      </footer>

      {editando && (
        <LancamentoDialog
          inicial={editando}
          mesSugerido={mes}
          onFechar={() => setEditando(null)}
          onSalvar={l => {
            salvar(l)
            setEditando(null)
          }}
          onExcluir={id => {
            excluir(id)
            setEditando(null)
          }}
        />
      )}
    </div>
  )
}
