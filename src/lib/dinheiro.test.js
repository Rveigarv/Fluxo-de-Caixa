import { describe, expect, it } from 'vitest'
import { lerValor } from './dinheiro'

describe('lerValor', () => {
  it.each([
    ['1.250,90', 125090],
    ['1250,9', 125090],
    ['1250.90', 125090],
    ['R$ 80', 8000],
    ['1.500', 150000],
    ['0,05', 5],
  ])('entende "%s"', (texto, centavos) => {
    expect(lerValor(texto)).toBe(centavos)
  })

  it.each(['', 'abc', '12,345', '-10'])('recusa "%s"', texto => {
    expect(lerValor(texto)).toBeNull()
  })
})
