// Premissas do projeto ProntoCorp × TQ Log (CD Simões Filho).
// Todos os valores são ESTIMADOS NO MOMENTO e editáveis no painel de Premissas.

export type Prazo = 'D+1' | 'D+15'
export type Categoria = 'Conectividade' | 'Segurança' | 'Operação e Suporte' | 'Implantação e Garantia'

export interface Servico {
  id: string
  nome: string
  categoria: Categoria
  prazo: Prazo
  precoM2: number // R$/m²/mês no Galpão Modelo, rateio estimado
  unidade: [string, string] // singular, plural
  qtdRef: number // quantidade por módulo no Galpão Modelo
  precoUnit: number // R$ por unidade por mês (derivado)
  descricao: string
  beneficios: string[]
}

export const CATEGORIAS: Categoria[] = ['Conectividade', 'Segurança', 'Operação e Suporte', 'Implantação e Garantia']

// Rateio estimado por serviço. A premissa validada é o total do Ecossistema
// completo: R$ 7,48/m² (R$ 11.715,28/mês por módulo de 1.565,90 m²).
const BASE: Omit<Servico, 'precoUnit'>[] = [
  {
    id: 'internet', nome: 'Internet + Wi-Fi', categoria: 'Conectividade', prazo: 'D+1', precoM2: 0.95, unidade: ['ponto de acesso Wi-Fi', 'pontos de acesso Wi-Fi'], qtdRef: 4,
    descricao: 'Conectividade no módulo em D+1 da assinatura, para o cliente acompanhar obra e mudança.',
    beneficios: ['Wi-Fi corporativo no módulo', 'Ativação em D+1 da assinatura', 'Links do condomínio já contratados e cabeados'],
  },
  {
    id: 'fibra', nome: 'Fibra Óptica', categoria: 'Conectividade', prazo: 'D+15', precoM2: 0.40, unidade: ['enlace', 'enlaces'], qtdRef: 1,
    descricao: 'Backbone em fibra óptica até o módulo, preparado para crescer com a operação.',
    beneficios: ['Alta capacidade até o rack do módulo', 'Infraestrutura entregue documentada', 'Sem obra extra para o inquilino'],
  },
  {
    id: 'link', nome: 'Link Redundante', categoria: 'Conectividade', prazo: 'D+15', precoM2: 0.45, unidade: ['link', 'links'], qtdRef: 1,
    descricao: 'Segundo link de internet para manter a operação se o link principal cair.',
    beneficios: ['Continuidade da operação', 'Comutação entre links', 'Monitorado junto com o NOC'],
  },
  {
    id: 'cabeamento', nome: 'Cabeamento Estruturado', categoria: 'Conectividade', prazo: 'D+15', precoM2: 1.10, unidade: ['ponto de rede', 'pontos de rede'], qtdRef: 48,
    descricao: 'Rede de dados com 48 pontos por módulo, com teste de certificação incluso.',
    beneficios: ['48 pontos de rede por módulo', 'Certificação do cabeamento', 'Pronto para coletores, impressoras e estações'],
  },
  {
    id: 'cftv', nome: 'CFTV IP', categoria: 'Segurança', prazo: 'D+15', precoM2: 1.30, unidade: ['câmera', 'câmeras'], qtdRef: 32,
    descricao: '32 câmeras IP por módulo, cobrindo docas, armazenagem e acessos.',
    beneficios: ['32 câmeras IP por módulo', 'Cobertura de docas e acessos', 'Gravação gerenciada pela equipe de campo'],
  },
  {
    id: 'alarme', nome: 'Alarme Perimetral', categoria: 'Segurança', prazo: 'D+15', precoM2: 0.55, unidade: ['sensor', 'sensores'], qtdRef: 12,
    descricao: 'Central de alarme perimetral com sensores no módulo.',
    beneficios: ['Proteção do perímetro do módulo', 'Integração com o CFTV', 'Acompanhamento de eventos'],
  },
  {
    id: 'som', nome: 'Sonorização', categoria: 'Segurança', prazo: 'D+15', precoM2: 0.40, unidade: ['caixa de som', 'caixas de som'], qtdRef: 8,
    descricao: 'Som ambiente e avisos para armazenagem, docas e áreas de apoio.',
    beneficios: ['Avisos de turno e de segurança', 'Zonas de áudio por área', 'Apoio a planos de evacuação'],
  },
  {
    id: 'suporte', nome: 'Suporte 24x7 (N1, N2 e N3)', categoria: 'Operação e Suporte', prazo: 'D+15', precoM2: 0.90, unidade: ['unidade', 'unidades'], qtdRef: 1,
    descricao: 'Suporte ao usuário e à infraestrutura de TI, 24 horas por dia, 7 dias por semana, nos níveis N1, N2 e N3.',
    beneficios: ['Equipe de campo residente no CD', 'Níveis N1, N2 e N3', 'Gestor Único de Relacionamento'],
  },
  {
    id: 'noc', nome: 'NOC', categoria: 'Operação e Suporte', prazo: 'D+15', precoM2: 0.45, unidade: ['unidade', 'unidades'], qtdRef: 1,
    descricao: 'Centro de operações de rede: monitoramento contínuo de links, rede e equipamentos.',
    beneficios: ['Monitoramento contínuo', 'Abertura proativa de chamados', 'Relatórios de disponibilidade'],
  },
  {
    id: 'soc', nome: 'SOC', categoria: 'Operação e Suporte', prazo: 'D+15', precoM2: 0.50, unidade: ['unidade', 'unidades'], qtdRef: 1,
    descricao: 'Centro de operações de segurança da informação: monitoramento e resposta a incidentes.',
    beneficios: ['Monitoramento de ameaças', 'Resposta a incidentes', 'Registro e tratamento de incidentes'],
  },
  {
    id: 'assistente', nome: 'Assistente Virtual', categoria: 'Operação e Suporte', prazo: 'D+15', precoM2: 0.18, unidade: ['unidade', 'unidades'], qtdRef: 1,
    descricao: 'Atendimento N1 e N2 com tecnologia e LLM próprias, já disponível, com escalonamento de chamados.',
    beneficios: ['Atendimento a qualquer hora', 'Abertura e acompanhamento de chamados', 'Escalonamento para a equipe humana'],
  },
  {
    id: 'implantacao', nome: 'Implantação', categoria: 'Implantação e Garantia', prazo: 'D+15', precoM2: 0.10, unidade: ['unidade', 'unidades'], qtdRef: 1,
    descricao: 'Projeto, instalação e testes de toda a infraestrutura contratada.',
    beneficios: ['Um só responsável pela obra de TI', 'Preserva pisos e áreas comuns', 'Testes antes da entrega'],
  },
  {
    id: 'handover', nome: 'Handover', categoria: 'Implantação e Garantia', prazo: 'D+15', precoM2: 0.05, unidade: ['unidade', 'unidades'], qtdRef: 1,
    descricao: 'Entrega documentada da infraestrutura para a operação do cliente.',
    beneficios: ['As-built e documentação', 'Passagem de conhecimento à equipe do cliente', 'Transição sem ruptura'],
  },
  {
    id: 'garantia', nome: 'Garantia Estendida', categoria: 'Implantação e Garantia', prazo: 'D+15', precoM2: 0.15, unidade: ['unidade', 'unidades'], qtdRef: 1,
    descricao: 'Garantia estendida de todos os equipamentos do contrato.',
    beneficios: ['Todos os equipamentos cobertos', 'Troca sem custo extra', 'Previsibilidade de custo'],
  },
]

export const AREA_MODELO = 1565.9
// Preço por unidade derivado do rateio por m² do Galpão Modelo (1.565,90 m²).
export const SERVICOS: Servico[] = BASE.map((s) => ({ ...s, precoUnit: Math.round(((s.precoM2 * AREA_MODELO) / s.qtdRef) * 100) / 100 }))

export const PRESETS: { id: string; nome: string; ids: string[] }[] = [
  { id: 'essencial', nome: 'Essencial', ids: ['internet', 'cabeamento', 'cftv', 'alarme', 'suporte', 'implantacao'] },
  { id: 'operacao', nome: 'Operação Segura', ids: ['internet', 'fibra', 'link', 'cabeamento', 'cftv', 'alarme', 'suporte', 'noc', 'implantacao', 'handover'] },
  { id: 'completo', nome: 'Ecossistema Completo', ids: SERVICOS.map((s) => s.id) },
]

export const PREMISSAS_PADRAO = {
  areaModulo: 1565.9, // m², Galpão Modelo
  locacaoM2: 0, // R$/m²; o usuário informa o valor estimado (exemplo do estudo: R$ 29,00)
  modulos: 1,
  capexModulo: 168700, // R$ por módulo, estimado
  modulosFase1: 31,
  reducaoRenovacao: 0.2, // 20% no mês 61, só sobre o Ecossistema
  concessaoAnos: 15,
}

export const AREAS_PRESET = [{ v: 1565.9, nome: 'Galpão Modelo · 1.565,90 m²' }]

export const CENARIOS = [
  { id: 'A', nome: 'Cenário A · Concessão', participacao: 0.05, capexTQ: 0, resumo: 'Infoxtec investe 100%. TQ Log recebe 5% da receita bruta. Concessão de 15 anos.' },
  { id: 'B', nome: 'Cenário B · Infra Própria', participacao: 0.55, capexTQ: 1, resumo: 'TQ Log investe 100% em equipamentos e infra; serviços com a Infoxtec. TQ Log recebe 55%.' },
  { id: 'C', nome: 'Cenário C · Rateio 50/50', participacao: 0.45, capexTQ: 0.5, resumo: 'Equipamentos rateados 50/50; serviços com a Infoxtec. TQ Log recebe 45%.' },
] as const
