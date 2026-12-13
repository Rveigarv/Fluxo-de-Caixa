import { useEffect, useRef, useState } from 'react'
import { CATEGORIAS } from '../lib/financas'
import { lerValor, valorParaCampo } from '../lib/dinheiro'
import { hojeISO, mesAtual } from '../lib/meses'

export default function LancamentoDialog({ inicial, mesSugerido, onSalvar, onExcluir, onFechar }) {
  const dialogo = useRef(null)
  const editando = Boolean(inicial.id)

  // Lançamento novo num mês passado já vem com o dia 1 daquele mês.
  const dataPadrao = mesSugerido === mesAtual() ? hojeISO() : `${mesSugerido}-01`

  const [tipo, setTipo] = useState(inicial.tipo ?? 'saida')
  const [valor, setValor] = useState(inicial.valor ? valorParaCampo(inicial.valor) : '')
  const [data, setData] = useState(inicial.data ?? dataPadrao)
  const [descricao, setDescricao] = useState(inicial.descricao ?? '')
  const [categoria, setCategoria] = useState(inicial.categoria ?? CATEGORIAS[inicial.tipo ?? 'saida'][0])
  const [tentouSalvar, setTentouSalvar] = useState(false)

  useEffect(() => {
    const el = dialogo.current
    el.showModal()
    return () => el.close()
  }, [])

  function trocarTipo(novo) {
    setTipo(novo)
    if (!CATEGORIAS[novo].includes(categoria)) setCategoria(CATEGORIAS[novo][0])
  }

  const centavos = lerValor(valor)
  const erros = {
    valor: centavos === null || centavos === 0 ? 'Digite um valor maior que zero, como 150,00.' : null,
    descricao: descricao.trim() ? null : 'Escreva uma descrição para achar o lançamento depois.',
    data: data ? null : 'Escolha a data.',
  }
  const valido = !erros.valor && !erros.descricao && !erros.data

  function enviar(e) {
    e.preventDefault()
    setTentouSalvar(true)
    if (!valido) return
    onSalvar({ ...inicial, tipo, valor: centavos, data, descricao: descricao.trim(), categoria })
  }

  const erro = campo => tentouSalvar && erros[campo] && <p className="erro" id={`erro-${campo}`}>{erros[campo]}</p>

  return (
    <dialog ref={dialogo} className="dialogo" onCancel={onFechar} aria-labelledby="dialogo-titulo">
      <form onSubmit={enviar} noValidate>
        <h2 id="dialogo-titulo">{editando ? 'Editar lançamento' : 'Novo lançamento'}</h2>

        <div className="tipo" role="radiogroup" aria-label="Tipo">
          {[['entrada', 'Entrada'], ['saida', 'Saída']].map(([v, nome]) => (
            <label key={v} className={`tipo-opcao ${v}${tipo === v ? ' marcada' : ''}`}>
              <input type="radio" name="tipo" value={v} checked={tipo === v} onChange={() => trocarTipo(v)} />
              {nome}
            </label>
          ))}
        </div>

        <label className="campo campo-valor">
          Valor
          <span className="com-prefixo">
            <span aria-hidden="true">R$</span>
            <input
              inputMode="decimal"
              autoFocus
              value={valor}
              onChange={e => setValor(e.target.value)}
              onBlur={() => centavos && setValor(valorParaCampo(centavos))}
              placeholder="0,00"
              aria-invalid={tentouSalvar && Boolean(erros.valor)}
              aria-describedby="erro-valor"
            />
          </span>
          {erro('valor')}
        </label>

        <label className="campo">
          Descrição
          <input
            value={descricao}
            onChange={e => setDescricao(e.target.value)}
            placeholder={tipo === 'entrada' ? 'Ex.: vendas do sábado' : 'Ex.: compra de farinha'}
            aria-invalid={tentouSalvar && Boolean(erros.descricao)}
            aria-describedby="erro-descricao"
          />
          {erro('descricao')}
        </label>

        <div className="campos-lado">
          <label className="campo">
            Categoria
            <select value={categoria} onChange={e => setCategoria(e.target.value)}>
              {CATEGORIAS[tipo].map(c => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label className="campo">
            Data
            <input type="date" value={data} onChange={e => setData(e.target.value)} />
            {erro('data')}
          </label>
        </div>

        <div className="dialogo-acoes">
          {editando && (
            <button
              type="button"
              className="perigo"
              onClick={() => confirm('Excluir este lançamento?') && onExcluir(inicial.id)}
            >
              Excluir
            </button>
          )}
          <button type="button" onClick={onFechar}>Cancelar</button>
          <button type="submit" className="principal">{editando ? 'Salvar alterações' : 'Lançar'}</button>
        </div>
      </form>
    </dialog>
  )
}
