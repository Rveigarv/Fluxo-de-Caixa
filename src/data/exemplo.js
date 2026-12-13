import { hojeISO, mesAtual, somarMeses } from '../lib/meses'

// Seis meses fictícios de uma padaria de bairro. O gerador é determinístico
// (mesma semente, mesmos números), então a demonstração abre sempre igual.

function sorteador(semente) {
  let s = semente
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
}

export function lancamentosExemplo(agora = new Date()) {
  const sortear = sorteador(42)
  const entre = (min, max) => Math.round((min + sortear() * (max - min)) / 100) * 100
  const hoje = hojeISO(agora)
  const ultimoMes = mesAtual(agora)
  const lista = []
  let id = 0

  const lancar = (mes, dia, tipo, categoria, descricao, valor) => {
    const data = `${mes}-${String(dia).padStart(2, '0')}`
    if (data > hoje) return
    lista.push({ id: `ex${++id}`, data, tipo, categoria, descricao, valor })
  }

  for (let i = 5; i >= 0; i--) {
    const mes = somarMeses(ultimoMes, -i)
    const dezembro = mes.endsWith('-12')

    // Entradas
    ;[7, 14, 21, 28].forEach((dia, semana) => {
      const extra = dezembro ? 1.35 : 1
      lancar(mes, dia, 'entrada', 'Vendas no balcão', `Vendas da semana ${semana + 1}`, Math.round(entre(980000, 1260000) * extra))
      lancar(mes, dia, 'entrada', 'Delivery', `Repasse do delivery, semana ${semana + 1}`, entre(190000, 310000))
    })
    lancar(mes, 9, 'entrada', 'Encomendas', 'Encomenda de salgados para festa', entre(60000, 140000))
    lancar(mes, 18, 'entrada', 'Encomendas', 'Bolo e doces para aniversário', entre(40000, 90000))
    if (dezembro) lancar(mes, 12, 'entrada', 'Encomendas', 'Cestas de Natal para empresa', 420000)

    // Saídas
    lancar(mes, 5, 'saida', 'Aluguel', 'Aluguel do ponto', 650000)
    lancar(mes, 5, 'saida', 'Salários', 'Salários da equipe', 1480000)
    lancar(mes, 20, 'saida', 'Impostos', 'Simples Nacional', entre(290000, 360000))
    lancar(mes, 3, 'saida', 'Fornecedores', 'Farinha, açúcar e fermento', entre(820000, 990000))
    lancar(mes, 10, 'saida', 'Fornecedores', 'Laticínios e frios', entre(540000, 680000))
    lancar(mes, 24, 'saida', 'Fornecedores', 'Hortifrúti e ovos', entre(210000, 290000))
    lancar(mes, 15, 'saida', 'Energia, água e internet', 'Conta de energia', entre(230000, 310000))
    lancar(mes, 15, 'saida', 'Energia, água e internet', 'Água e internet', entre(42000, 52000))
    lancar(mes, 8, 'saida', 'Embalagens', 'Sacos de papel e caixas', entre(60000, 95000))
    if (i % 2 === 0) lancar(mes, 11, 'saida', 'Marketing', 'Anúncios no Instagram', entre(30000, 60000))
    if (i === 3) lancar(mes, 22, 'saida', 'Manutenção', 'Conserto do forno', 380000)
    if (dezembro) lancar(mes, 18, 'saida', 'Salários', 'Décimo terceiro', 1480000)
  }

  return lista
}
