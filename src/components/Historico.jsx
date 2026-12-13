import { useState } from 'react'
import { formatarCompacto, formatarReais } from '../lib/dinheiro'
import { abreviacaoDoMes, mesAtual, nomeDoMes } from '../lib/meses'

// Lucro dos últimos seis meses em barras acima e abaixo do zero.
// Clicar numa barra abre aquele mês.
export default function Historico({ meses, selecionado, onSelecionar }) {
  const [foco, setFoco] = useState(null)

  const temNegativo = meses.some(m => m.lucro < 0)
  const temPositivo = meses.some(m => m.lucro > 0)
  // Espaço acima e abaixo da linha do zero, proporcional ao que existe de cada lado.
  const acima = temPositivo ? Math.max(...meses.map(m => Math.max(0, m.lucro))) : 0
  const abaixo = temNegativo ? Math.max(...meses.map(m => Math.max(0, -m.lucro))) : 0
  const total = Math.max(1, acima + abaixo)
  const linhaZero = (acima / total) * 100

  const detalhe = meses.find(m => m.mes === (foco ?? selecionado))

  return (
    <section className="painel historico" aria-labelledby="historico-titulo">
      <h2 id="historico-titulo">Resultado mês a mês</h2>
      <p className="legenda-grafico">Lucro ou prejuízo dos últimos seis meses. Clique num mês para abrir.</p>

      <div className="colunas" style={{ '--zero': linhaZero }} onMouseLeave={() => setFoco(null)}>
        {meses.map(m => {
          const altura = (Math.abs(m.lucro) / total) * 100
          const emAndamento = m.mes === mesAtual()
          return (
            <button
              key={m.mes}
              className={`coluna${m.mes === selecionado ? ' selecionada' : ''}${m.lucro < 0 ? ' negativa' : ''}${emAndamento ? ' parcial' : ''}`}
              onClick={() => onSelecionar(m.mes)}
              onMouseEnter={() => setFoco(m.mes)}
              onFocus={() => setFoco(m.mes)}
              onBlur={() => setFoco(null)}
              aria-label={`${nomeDoMes(m.mes)}: ${m.lucro < 0 ? 'prejuízo' : 'lucro'} de ${formatarReais(Math.abs(m.lucro))}${emAndamento ? ', mês em andamento' : ''}`}
              aria-pressed={m.mes === selecionado}
            >
              <span className="area">
                <span
                  className="barra"
                  style={m.lucro >= 0
                    ? { bottom: `${100 - linhaZero}%`, height: `${altura}%` }
                    : { top: `${linhaZero}%`, height: `${altura}%` }}
                />
              </span>
              <span className="mes">{abreviacaoDoMes(m.mes)}</span>
            </button>
          )
        })}
        <span className="linha-zero" aria-hidden="true" />
      </div>

      {detalhe && (
        <dl className="historico-detalhe" aria-live="polite">
          <div className="detalhe-mes"><dt className="so-leitor">Mês</dt><dd>{nomeDoMes(detalhe.mes)}{detalhe.mes === mesAtual() ? ', até agora' : ''}</dd></div>
          <div><dt>Entrou</dt><dd>{formatarCompacto(detalhe.faturamento)}</dd></div>
          <div><dt>Saiu</dt><dd>{formatarCompacto(detalhe.gastos)}</dd></div>
          <div><dt>{detalhe.lucro < 0 ? 'Faltou' : 'Sobrou'}</dt><dd>{formatarCompacto(Math.abs(detalhe.lucro))}</dd></div>
        </dl>
      )}
    </section>
  )
}
