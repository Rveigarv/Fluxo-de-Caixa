// Valores ficam em centavos (inteiros) para não acumular erro de ponto flutuante.

const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const compacto = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

export function formatarReais(centavos) {
  return moeda.format(centavos / 100)
}

// "R$ 12,4 mil", para eixos e rótulos curtos de gráfico.
export function formatarCompacto(centavos) {
  return `R$ ${compacto.format(centavos / 100)}`
}

// Converte o que a pessoa digitou ("1.250,90", "1250.9", "R$ 80") em centavos.
// Retorna null quando não dá para entender o valor.
export function lerValor(texto) {
  const limpo = String(texto).replace(/[R$\s]/g, '')
  if (!limpo) return null
  let normalizado = limpo
  if (limpo.includes(',')) {
    normalizado = limpo.replace(/\./g, '').replace(',', '.')
  } else if (/^\d{1,3}(\.\d{3})+$/.test(limpo)) {
    normalizado = limpo.replace(/\./g, '')
  }
  if (!/^\d+(\.\d{1,2})?$/.test(normalizado)) return null
  return Math.round(Number(normalizado) * 100)
}

export function valorParaCampo(centavos) {
  return (centavos / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}
