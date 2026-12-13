# Saldo: fluxo de caixa

Controle de fluxo de caixa para pequenos negócios. Você lança o que entrou e o que saiu, e o sistema mostra quanto faturou, quanto gastou e, no fim, quanto sobrou de lucro no mês.

Os números de exemplo são de uma padaria fictícia, com seis meses de movimento.

![Tela principal com o lucro de novembro](docs/tela.png)

## O que tem

**Resultado do mês.** A primeira coisa na tela é a resposta para "sobrou ou faltou dinheiro?", com o faturamento, os gastos, a margem e a comparação com o mês anterior. No mês que ainda está em andamento, o texto deixa claro que o resultado é parcial.

**Para onde foi o dinheiro.** Um gráfico em cascata que começa no faturamento e vai descontando cada tipo de gasto, do maior para o menor, até chegar ao lucro. Cada linha mostra o valor e quanto ele representa do faturamento, então dá para ler como tabela.

**Resultado mês a mês.** O lucro ou prejuízo dos últimos seis meses, em barras acima e abaixo do zero. Clicar numa barra abre aquele mês. O mês em andamento aparece hachurado, para não ser confundido com um mês fechado.

**Lançamentos.** Lista do mês com filtro de entradas e saídas, busca e exportação para planilha (CSV no formato que o Excel em português abre direto). Clicar num lançamento abre a edição.

**Novo lançamento.** Entrada ou saída, valor, descrição, categoria e data. O campo de valor entende "1.250,90", "1250,9" ou "R$ 80".

Também tem modo escuro automático, versão para celular e endereço por mês: `?mes=2026-11` abre direto novembro.

<img src="docs/celular.png" alt="Versão para celular" width="280">

## Decisões técnicas

- **Cálculos separados da interface.** Resumo, totais por categoria, degraus da cascata, histórico e geração do CSV ficam em funções puras em [`src/lib/financas.js`](src/lib/financas.js), testadas com Vitest.
- **Dinheiro em centavos.** Os valores são inteiros, para não acumular erro de ponto flutuante. A formatação usa `Intl.NumberFormat`.
- **Datas como texto `AAAA-MM-DD`.** Assim o mês de um lançamento não muda por causa do fuso horário.
- **Cores testadas para daltonismo.** O par verde-azulado e laranja das entradas e saídas passou por um validador de contraste e de separação para os tipos de daltonismo, nos temas claro e escuro. As cores nunca aparecem sozinhas: todo valor tem sinal de + ou −.
- **Gráficos feitos à mão** com HTML e CSS, sem biblioteca de gráficos. A cascata é uma tabela de verdade, o que ajuda leitores de tela.
- **`<dialog>` nativo** para o formulário, com validação e mensagens que dizem como corrigir o erro.
- **Persistência no `localStorage`**, para rodar sem servidor. O próximo passo seria uma API com PostgreSQL e login.

![Modo escuro](docs/escuro.png)

## Rodando

Precisa do Node.js 18 ou mais recente.

```bash
git clone https://github.com/Rveigarv/fluxo-de-caixa.git
cd fluxo-de-caixa
npm install
npm run dev
```

```bash
npm test        # testes
npm run lint    # ESLint
npm run build   # versão de produção em dist/
```

## Estrutura

```
src/
  App.jsx                    mês escolhido e montagem da página
  components/
    Resultado.jsx            lucro do mês e números principais
    Cascata.jsx              do faturamento até o lucro
    Historico.jsx            resultado dos últimos seis meses
    Lancamentos.jsx          lista, filtros e exportação
    LancamentoDialog.jsx     formulário de entrada e saída
  lib/
    financas.js              cálculos (com testes)
    dinheiro.js              formatação e leitura de valores (com testes)
    meses.js                 datas e nomes de meses
    useLancamentos.js        lançamentos salvos no navegador
  data/
    exemplo.js               seis meses de uma padaria fictícia
```

---

Feito por Rian Ramos Veiga. Outros projetos em [github.com/Rveigarv](https://github.com/Rveigarv).
