import { resumo } from '../lib/financas'
import { formatarReais } from '../lib/dinheiro'
import { mesAtual, nomeDoMes } from '../lib/meses'

const porcentagem = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 1 })

// O número que responde "sobrou ou faltou dinheiro neste mês?".
export default function Resultado({ mes, lancamentos, anterior }) {
  const { faturamento, gastos, lucro, margem } = resumo(lancamentos)
  const emAndamento = mes === mesAtual()
  const nome = nomeDoMes(mes, { comAno: false })
  const vazio = lancamentos.length === 0

  let frase
  if (vazio) frase = `Nenhum lançamento em ${nome}.`
  else if (emAndamento) frase = lucro >= 0 ? `Sobrou até agora em ${nome}` : `Falta até agora para cobrir os gastos de ${nome}`
  else frase = lucro >= 0 ? `Lucro de ${nome}` : `Prejuízo de ${nome}`

  const variacao = !vazio && anterior && anterior.faturamento > 0 && !emAndamento ? lucro - anterior.lucro : null

  return (
    <section className="resultado" aria-labelledby="resultado-titulo">
      <div className="resultado-principal">
        <h1 id="resultado-titulo">{frase}</h1>
        {!vazio && (
          <p className={`valor-lucro${lucro < 0 ? ' negativo' : ''}`}>
            {formatarReais(Math.abs(lucro))}
          </p>
        )}
        {variacao !== null && variacao !== 0 && (
          <p className="comparacao">
            {formatarReais(Math.abs(variacao))} {variacao > 0 ? 'a mais' : 'a menos'} que o resultado de {nomeDoMes(anterior.mes, { comAno: false })}.
          </p>
        )}
        {emAndamento && !vazio && <p className="comparacao">O mês ainda não fechou, então ainda faltam entradas e saídas.</p>}
      </div>

      <dl className="resultado-numeros">
        <div>
          <dt><span className="marcador entrada" aria-hidden="true" />Faturamento</dt>
          <dd>{formatarReais(faturamento)}</dd>
        </div>
        <div>
          <dt><span className="marcador saida" aria-hidden="true" />Gastos</dt>
          <dd>{formatarReais(gastos)}</dd>
        </div>
        <div>
          <dt>Margem</dt>
          <dd>{margem === null ? 'Sem faturamento' : `${porcentagem.format(margem)}%`}</dd>
        </div>
      </dl>
    </section>
  )
}
