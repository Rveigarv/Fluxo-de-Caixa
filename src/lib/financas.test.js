import { describe, expect, it } from 'vitest'
import { cascata, doMes, historico, paraCSV, resumo, totaisPorCategoria } from './financas'

const l = (id, data, tipo, categoria, valor, descricao = id) => ({ id, data, tipo, categoria, valor, descricao })

const lancamentos = [
  l('a', '2026-11-03', 'entrada', 'Vendas no balcão', 500000),
  l('b', '2026-11-10', 'entrada', 'Encomendas', 100000),
  l('c', '2026-11-05', 'saida', 'Aluguel', 150000),
  l('d', '2026-11-12', 'saida', 'Fornecedores', 200000),
  l('e', '2026-11-20', 'saida', 'Fornecedores', 50000),
  l('f', '2026-12-01', 'entrada', 'Vendas no balcão', 80000),
]

describe('resumo', () => {
  it('calcula faturamento, gastos, lucro e margem', () => {
    expect(resumo(doMes(lancamentos, '2026-11'))).toEqual({
      faturamento: 600000,
      gastos: 400000,
      lucro: 200000,
      margem: (200000 / 600000) * 100,
    })
  })

  it('não inventa margem quando não houve faturamento', () => {
    expect(resumo([l('x', '2026-11-01', 'saida', 'Aluguel', 1000)]).margem).toBeNull()
  })
})

describe('totaisPorCategoria', () => {
  it('soma por categoria e ordena do maior para o menor', () => {
    expect(totaisPorCategoria(lancamentos, 'saida')).toEqual([
      { categoria: 'Fornecedores', valor: 250000 },
      { categoria: 'Aluguel', valor: 150000 },
    ])
  })
})

describe('cascata', () => {
  it('desce do faturamento até o lucro', () => {
    const degraus = cascata(doMes(lancamentos, '2026-11'))
    expect(degraus.map(d => [d.rotulo, d.de, d.ate])).toEqual([
      ['Faturamento', 0, 600000],
      ['Fornecedores', 600000, 350000],
      ['Aluguel', 350000, 200000],
      ['Lucro', 0, 200000],
    ])
  })

  it('chama de prejuízo quando os gastos passam do faturamento', () => {
    const degraus = cascata([l('x', '2026-11-01', 'saida', 'Aluguel', 1000)])
    expect(degraus.at(-1)).toMatchObject({ rotulo: 'Prejuízo', ate: -1000 })
  })
})

describe('historico', () => {
  it('traz os meses em ordem, incluindo meses sem lançamento', () => {
    const h = historico(lancamentos, '2026-12', 3)
    expect(h.map(m => [m.mes, m.lucro])).toEqual([
      ['2026-10', 0],
      ['2026-11', 200000],
      ['2026-12', 80000],
    ])
  })

  it('atravessa a virada do ano', () => {
    expect(historico([], '2027-01', 2).map(m => m.mes)).toEqual(['2026-12', '2027-01'])
  })
})

describe('paraCSV', () => {
  it('gera CSV no formato do Excel brasileiro', () => {
    const csv = paraCSV([l('c', '2026-11-05', 'saida', 'Aluguel', 150000, 'Aluguel; novembro')])
    expect(csv.split('\n')).toEqual([
      'Data;Descrição;Categoria;Tipo;Valor',
      '05/11/2026;"Aluguel; novembro";Aluguel;Saída;-1500,00',
    ])
  })
})
