import { cascata, resumo } from '../lib/financas'
import { formatarReais } from '../lib/dinheiro'
import { mesAtual, nomeDoMes } from '../lib/meses'

const porcentagem = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })
const CLASSE = { total: 'inicio', saida: 'gasto', resultado: 'fim' }

// Gráfico em cascata deitado: cada linha é um degrau, do faturamento até o lucro.
// Os valores ficam numa coluna de texto, então o gráfico também funciona como tabela.
export default function Cascata({ mes, lancamentos }) {
  const degraus = cascata(lancamentos)
  const { faturamento } = resumo(lancamentos)

  if (lancamentos.length === 0) {
    return (
      <section className="painel cascata">
        <h2>Para onde foi o dinheiro</h2>
        <p className="vazio">Lance as entradas e saídas de {nomeDoMes(mes, { comAno: false })} para ver o caminho do faturamento até o lucro.</p>
      </section>
    )
  }

  // Escala horizontal: do menor valor (zero ou o prejuízo) até o maior nível alcançado.
  const minimo = Math.min(0, ...degraus.map(d => Math.min(d.de, d.ate)))
  const maximo = Math.max(1, ...degraus.map(d => Math.max(d.de, d.ate)))
  const pos = v => ((v - minimo) / (maximo - minimo)) * 100
  const zero = pos(0)

  const ultimo = degraus.at(-1)
  if (mes === mesAtual()) ultimo.rotulo = 'Resultado até agora'

  return (
    <section className="painel cascata" aria-labelledby="cascata-titulo">
      <h2 id="cascata-titulo">Para onde foi o dinheiro</h2>
      <p className="legenda-grafico">
        Começa no faturamento e desconta cada tipo de gasto, do maior para o menor.
      </p>

      <table className="cascata-tabela">
        <thead className="so-leitor">
          <tr><th>Etapa</th><th>Gráfico</th><th>Valor</th><th>Parte do faturamento</th></tr>
        </thead>
        <tbody>
          {degraus.map(d => {
            const inicio = pos(Math.min(d.de, d.ate))
            const largura = Math.max(Math.abs(pos(d.ate) - pos(d.de)), 0.4)
            const negativo = d.tipo === 'resultado' && d.ate < 0
            const parte = faturamento > 0 ? Math.abs(d.valor) / faturamento * 100 : null
            return (
              <tr key={d.rotulo} className={`degrau ${CLASSE[d.tipo]}${negativo ? ' negativo' : ''}`}>
                <th scope="row">{d.rotulo}</th>
                <td className="trilha" aria-hidden="true">
                  <span className="zero" style={{ left: `${zero}%` }} />
                  <span className="barra" style={{ left: `${inicio}%`, width: `${largura}%` }} />
                </td>
                <td className="valor">
                  {d.tipo === 'saida' ? '−' : negativo ? '−' : ''}
                  {formatarReais(Math.abs(d.valor))}
                </td>
                <td className="parte">
                  {parte === null || d.tipo === 'total' ? '' : `${porcentagem.format(parte)}%`}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
