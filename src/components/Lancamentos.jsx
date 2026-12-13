import { useState } from 'react'
import { ordenarPorData, paraCSV } from '../lib/financas'
import { formatarReais } from '../lib/dinheiro'
import { formatarDia, nomeDoMes } from '../lib/meses'

const FILTROS = [
  { valor: 'todos', nome: 'Tudo' },
  { valor: 'entrada', nome: 'Entradas' },
  { valor: 'saida', nome: 'Saídas' },
]

function baixarCSV(nomeArquivo, conteudo) {
  // O BOM no começo faz o Excel reconhecer os acentos.
  const blob = new Blob(['﻿' + conteudo], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = Object.assign(document.createElement('a'), { href: url, download: nomeArquivo })
  link.click()
  URL.revokeObjectURL(url)
}

export default function Lancamentos({ mes, lancamentos, onEditar, onNovo }) {
  const [filtro, setFiltro] = useState('todos')
  const [busca, setBusca] = useState('')

  const termo = busca.trim().toLowerCase()
  const visiveis = ordenarPorData(lancamentos)
    .filter(l => filtro === 'todos' || l.tipo === filtro)
    .filter(l => !termo || l.descricao.toLowerCase().includes(termo) || l.categoria.toLowerCase().includes(termo))

  return (
    <section className="lancamentos" aria-labelledby="lancamentos-titulo">
      <div className="lancamentos-topo">
        <h2 id="lancamentos-titulo">Lançamentos de {nomeDoMes(mes, { comAno: false })}</h2>
        <div className="lancamentos-controles">
          <div className="segmentado" role="group" aria-label="Mostrar">
            {FILTROS.map(f => (
              <button key={f.valor} aria-pressed={filtro === f.valor} onClick={() => setFiltro(f.valor)}>
                {f.nome}
              </button>
            ))}
          </div>
          <input
            type="search"
            placeholder="Buscar"
            aria-label="Buscar lançamento por descrição ou categoria"
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />
          <button
            disabled={lancamentos.length === 0}
            onClick={() => baixarCSV(`fluxo-de-caixa-${mes}.csv`, paraCSV(lancamentos))}
          >
            Baixar planilha
          </button>
        </div>
      </div>

      {lancamentos.length === 0 ? (
        <div className="vazio">
          <p>Ainda não há lançamentos neste mês.</p>
          <button className="principal" onClick={onNovo}>Lançar a primeira entrada ou saída</button>
        </div>
      ) : visiveis.length === 0 ? (
        <p className="vazio">Nenhum lançamento encontrado com esse filtro.</p>
      ) : (
        <table className="tabela">
          <thead>
            <tr>
              <th scope="col">Dia</th>
              <th scope="col">Descrição</th>
              <th scope="col" className="categoria">Categoria</th>
              <th scope="col" className="num">Valor</th>
            </tr>
          </thead>
          <tbody>
            {visiveis.map(l => (
              <tr key={l.id} onClick={() => onEditar(l)}>
                <td className="dia">{formatarDia(l.data)}</td>
                <td>
                  <button className="linha-botao" onClick={e => { e.stopPropagation(); onEditar(l) }}>
                    {l.descricao}
                  </button>
                </td>
                <td className="categoria">
                  <span className={`marcador ${l.tipo}`} aria-hidden="true" />
                  {l.categoria}
                </td>
                <td className="num">
                  <span className="so-leitor">{l.tipo === 'entrada' ? 'Entrada de ' : 'Saída de '}</span>
                  <span aria-hidden="true">{l.tipo === 'entrada' ? '+' : '−'}</span>
                  {formatarReais(l.valor)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
