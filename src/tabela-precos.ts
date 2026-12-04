// TABELA DE PREÇOS DO ECOSSISTEMA DE SERVIÇOS
// Arquivo único para revisar valores no código. Também editável na tela "Tabela de Preços" do simulador.
//
// custo   = custo unitário mensal (R$ por unidade por mês)
// markup  = margem em % sobre o custo (preço = custo × (1 + markup/100))
// qtdRef  = quantidade por módulo no Galpão Modelo (1.565,90 m²), usada nas combinações prontas
// origem  = de onde veio o número
//
// Valores do app de referência: custo + markup de 30% por item.
// Itens sem número no app de referência: preço estimado pelo rateio do total de R$ 7,48/m² do estudo.
// Todos os valores são estimados no momento.

export interface LinhaPreco {
  id: string
  custo: number
  markup: number
  qtdRef: number
  origem: string
}

export const TABELA_PRECOS: LinhaPreco[] = [
  { id: 'internet', custo: 286.08, markup: 30, qtdRef: 4, origem: 'Preço: rateio de R$ 7,48/m² · Qtd.: estimada' },
  { id: 'fibra', custo: 481.82, markup: 30, qtdRef: 1, origem: 'Preço: rateio de R$ 7,48/m²' },
  { id: 'link', custo: 542.04, markup: 30, qtdRef: 1, origem: 'Preço: rateio de R$ 7,48/m²' },
  { id: 'cabeamento', custo: 40, markup: 30, qtdRef: 48, origem: 'Preço: app de referência · Qtd.: estudo (48 pontos)' },
  { id: 'switch', custo: 100, markup: 30, qtdRef: 1, origem: 'Preço: app de referência · Qtd.: estimada' },
  { id: 'cftv', custo: 35, markup: 30, qtdRef: 32, origem: 'Preço: app de referência · Qtd.: estudo (32 câmeras)' },
  { id: 'alarme', custo: 200, markup: 30, qtdRef: 1, origem: 'Preço: app de referência · Qtd.: estimada' },
  { id: 'som', custo: 45, markup: 30, qtdRef: 8, origem: 'Preço: app de referência · Qtd.: estimada' },
  { id: 'desktop', custo: 100, markup: 30, qtdRef: 1, origem: 'Preço: app de referência · Qtd.: estimada' },
  { id: 'suporte', custo: 1084.08, markup: 30, qtdRef: 1, origem: 'Preço: rateio de R$ 7,48/m²' },
  { id: 'noc', custo: 542.04, markup: 30, qtdRef: 1, origem: 'Preço: rateio de R$ 7,48/m²' },
  { id: 'soc', custo: 602.27, markup: 30, qtdRef: 1, origem: 'Preço: rateio de R$ 7,48/m²' },
  { id: 'assistente', custo: 216.82, markup: 30, qtdRef: 1, origem: 'Preço: rateio de R$ 7,48/m²' },
  { id: 'implantacao', custo: 120.45, markup: 30, qtdRef: 1, origem: 'Preço: rateio de R$ 7,48/m²' },
  { id: 'handover', custo: 60.23, markup: 30, qtdRef: 1, origem: 'Preço: rateio de R$ 7,48/m²' },
  { id: 'garantia', custo: 180.68, markup: 30, qtdRef: 1, origem: 'Preço: rateio de R$ 7,48/m²' },
]
