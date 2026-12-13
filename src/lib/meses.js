// Mês no formato "AAAA-MM" e datas no formato "AAAA-MM-DD", sempre como texto,
// para não depender de fuso horário.

export function mesDe(dataISO) {
  return dataISO.slice(0, 7)
}

export function mesAtual(agora = new Date()) {
  return `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}`
}

export function hojeISO(agora = new Date()) {
  return `${mesAtual(agora)}-${String(agora.getDate()).padStart(2, '0')}`
}

export function somarMeses(mes, n) {
  const [a, m] = mes.split('-').map(Number)
  const d = new Date(a, m - 1 + n, 1)
  return mesAtual(d)
}

export function nomeDoMes(mes, { comAno = true } = {}) {
  const [a, m] = mes.split('-').map(Number)
  const nome = new Date(a, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long' })
  return comAno ? `${nome} de ${a}` : nome
}

export function abreviacaoDoMes(mes) {
  const [a, m] = mes.split('-').map(Number)
  return new Date(a, m - 1, 1).toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')
}

export function formatarDia(dataISO) {
  const [, m, d] = dataISO.split('-')
  return `${d}/${m}`
}
