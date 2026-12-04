import { CENARIOS, SERVICOS } from './data'
import { LinhaPreco, TABELA_PRECOS } from './tabela-precos'

export interface Estado {
  cliente: string
  modulos: number
  areaModulo: number
  locacaoM2: number
  qtd: Record<string, number> // quantidade por módulo; 0 = não contratado
  ajustes: Record<string, Partial<Pick<LinhaPreco, 'custo' | 'markup' | 'qtdRef'>>> // edições da Tabela de Preços
  capexModulo: number
  modulosFase1: number
  cenario: 'A' | 'B' | 'C'
  reducaoRenovacao: number
  concessaoAnos: number
}

export const brl = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const num = (v: number, d = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })
export const pct = (v: number, d = 1) => `${num(v * 100, d)}%`

export function linhaDe(e: Estado, id: string): LinhaPreco {
  const base = TABELA_PRECOS.find((l) => l.id === id)!
  return { ...base, ...(e.ajustes[id] || {}) }
}
export const precoUnit = (l: Pick<LinhaPreco, 'custo' | 'markup'>) => Math.round(l.custo * (1 + l.markup / 100) * 100) / 100
export const precoDe = (e: Estado, id: string) => precoUnit(linhaDe(e, id))
export const qtdRefDe = (e: Estado, id: string) => linhaDe(e, id).qtdRef
export const qtdPreset = (e: Estado, ids: string[]) => Object.fromEntries(SERVICOS.map((s) => [s.id, ids.includes(s.id) ? qtdRefDe(e, s.id) : 0]))
export const qtdDe = (e: Estado, id: string) => e.qtd[id] ?? 0
export const selecionados = (e: Estado) => SERVICOS.filter((s) => qtdDe(e, s.id) > 0).map((s) => s.id)
export const unid = (s: { unidade: [string, string] }, n: number) => (n === 1 ? s.unidade[0] : s.unidade[1])
// valor mensal por módulo de um serviço
export const mesModulo = (e: Estado, id: string) => precoDe(e, id) * qtdDe(e, id)

export function calcular(e: Estado) {
  const area = e.modulos * e.areaModulo
  const itens = SERVICOS.filter((s) => qtdDe(e, s.id) > 0).map((s) => {
    const mes = mesModulo(e, s.id) * e.modulos
    return { ...s, q: qtdDe(e, s.id), unit: precoDe(e, s.id), mes, m2: area ? mes / area : 0 }
  })
  const ecoMes = itens.reduce((a, i) => a + i.mes, 0)
  const ecoM2 = area ? ecoMes / area : 0
  const baseMes = area * e.locacaoM2
  const totalMes = baseMes + ecoMes
  const ecoMesRenov = ecoMes * (1 - e.reducaoRenovacao)
  const completoMes = SERVICOS.reduce((a, s) => a + precoDe(e, s.id) * qtdRefDe(e, s.id), 0)
  const custoCompletoMes = SERVICOS.reduce((a, s) => a + linhaDe(e, s.id).custo * qtdRefDe(e, s.id), 0)
  const completoM2 = e.areaModulo ? completoMes / e.areaModulo : 0
  return {
    area, itens, ecoM2, baseMes, ecoMes, totalMes,
    totalM2: e.locacaoM2 + ecoM2,
    baseAno: baseMes * 12, totalAno: totalMes * 12, ecoAno: ecoMes * 12,
    valorizacao: e.locacaoM2 ? ecoM2 / e.locacaoM2 : 0,
    ecoMesRenov, economiaRenovAno: (ecoMes - ecoMesRenov) * 12,
    totalMesRenov: baseMes + ecoMesRenov,
    d1: itens.filter((i) => i.prazo === 'D+1'), d15: itens.filter((i) => i.prazo === 'D+15'),
    completoM2, completoMes, custoCompletoMes,
  }
}

// Visão do empreendimento (uso interno TQ Log): projeção da Fase 1 com a seleção atual por módulo.
export function empreendimento(e: Estado) {
  const c = CENARIOS.find((x) => x.id === e.cenario)!
  const receitaModulo = SERVICOS.reduce((a, s) => a + mesModulo(e, s.id), 0)
  const ecoM2 = e.areaModulo ? receitaModulo / e.areaModulo : 0
  const receitaFase = receitaModulo * e.modulosFase1
  const partMes = receitaFase * c.participacao
  const meses = e.concessaoAnos * 12
  // meses 1–60 cheios; do mês 61 em diante, Ecossistema com a redução de renovação
  const mesesCheios = Math.min(60, meses)
  const mesesRenov = Math.max(0, meses - 60)
  const partConcessao = partMes * mesesCheios + partMes * (1 - e.reducaoRenovacao) * mesesRenov
  const capexTotal = e.capexModulo * e.modulosFase1
  const capexTQ = capexTotal * c.capexTQ
  const payback = capexTQ > 0 && partMes > 0 ? capexTQ / partMes : 0
  return { c, ecoM2, receitaModulo, receitaFase, partMes, partAno: partMes * 12, partConcessao, capexTotal, capexTQ, payback, receitaConcessao: receitaFase * mesesCheios + receitaFase * (1 - e.reducaoRenovacao) * mesesRenov }
}
