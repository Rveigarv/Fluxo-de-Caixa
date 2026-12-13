import { mesDe, somarMeses } from './meses'

export const CATEGORIAS = {
  entrada: ['Vendas no balcão', 'Encomendas', 'Delivery', 'Outras entradas'],
  saida: [
    'Fornecedores',
    'Salários',
    'Aluguel',
    'Impostos',
    'Energia, água e internet',
    'Embalagens',
    'Marketing',
    'Manutenção',
    'Outras saídas',
  ],
}

export function doMes(lancamentos, mes) {
  return lancamentos.filter(l => mesDe(l.data) === mes)
}

export function resumo(lancamentos) {
  let faturamento = 0
  let gastos = 0
  for (const l of lancamentos) {
    if (l.tipo === 'entrada') faturamento += l.valor
    else gastos += l.valor
  }
  const lucro = faturamento - gastos
  // Margem em porcentagem; sem faturamento não existe margem.
  const margem = faturamento > 0 ? (lucro / faturamento) * 100 : null
  return { faturamento, gastos, lucro, margem }
}

export function totaisPorCategoria(lancamentos, tipo) {
  const totais = new Map()
  for (const l of lancamentos) {
    if (l.tipo !== tipo) continue
    totais.set(l.categoria, (totais.get(l.categoria) ?? 0) + l.valor)
  }
  return [...totais].map(([categoria, valor]) => ({ categoria, valor })).sort((a, b) => b.valor - a.valor)
}

// Degraus da cascata: começa no faturamento, desce um degrau por categoria de gasto
// (da maior para a menor) e termina no lucro.
export function cascata(lancamentos) {
  const { faturamento, lucro } = resumo(lancamentos)
  const degraus = [{ rotulo: 'Faturamento', tipo: 'total', de: 0, ate: faturamento, valor: faturamento }]
  let nivel = faturamento
  for (const { categoria, valor } of totaisPorCategoria(lancamentos, 'saida')) {
    degraus.push({ rotulo: categoria, tipo: 'saida', de: nivel, ate: nivel - valor, valor: -valor })
    nivel -= valor
  }
  degraus.push({ rotulo: lucro >= 0 ? 'Lucro' : 'Prejuízo', tipo: 'resultado', de: 0, ate: lucro, valor: lucro })
  return degraus
}

export function historico(lancamentos, mesFinal, quantidade = 6) {
  return Array.from({ length: quantidade }, (_, i) => {
    const mes = somarMeses(mesFinal, i - quantidade + 1)
    return { mes, ...resumo(doMes(lancamentos, mes)) }
  })
}

export function ordenarPorData(lancamentos) {
  return [...lancamentos].sort((a, b) => b.data.localeCompare(a.data) || a.descricao.localeCompare(b.descricao))
}

// CSV com ponto e vírgula e vírgula decimal, que é o que o Excel em português espera.
export function paraCSV(lancamentos) {
  const campo = texto => (/[";\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto)
  const linhas = ordenarPorData(lancamentos)
    .reverse()
    .map(l => {
      const valor = ((l.tipo === 'saida' ? -l.valor : l.valor) / 100).toFixed(2).replace('.', ',')
      const data = l.data.split('-').reverse().join('/')
      return [data, campo(l.descricao), campo(l.categoria), l.tipo === 'entrada' ? 'Entrada' : 'Saída', valor].join(';')
    })
  return ['Data;Descrição;Categoria;Tipo;Valor', ...linhas].join('\n')
}
