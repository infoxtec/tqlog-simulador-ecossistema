import { useEffect, useMemo, useState } from 'react'
import { AREAS_PRESET, CATEGORIAS, CENARIOS, PREMISSAS_PADRAO, PRESETS, SERVICOS } from './data'
import { brl, calcular, empreendimento, Estado, linhaDe, num, pct, precoDe, precoUnit, qtdDe, qtdPreset, qtdRefDe, selecionados, unid } from './calc'
import { TABELA_PRECOS } from './tabela-precos'
import Planta from './Planta'
import logo from './assets/logo-tqlog.png'
import capa from './assets/capa-tqlog.jpg'

type Vista = 'inicio' | 'modulo' | 'ecossistema' | 'comparativo' | 'proposta' | 'empreendimento' | 'tabela'
const PASSOS: { id: Vista; nome: string }[] = [
  { id: 'modulo', nome: 'Módulo' },
  { id: 'ecossistema', nome: 'Ecossistema' },
  { id: 'comparativo', nome: 'Comparativo' },
  { id: 'proposta', nome: 'Proposta' },
]
const VISTAS: Vista[] = ['inicio', 'modulo', 'ecossistema', 'comparativo', 'proposta', 'empreendimento', 'tabela']
const CHAVE = 'tqlog-simulador-v3'
const qtdInicial = Object.fromEntries(TABELA_PRECOS.map((l) => [l.id, l.qtdRef]))
const nomeDe = (id: string) => SERVICOS.find((s) => s.id === id)!.nome
const numBR = (t: string) => parseFloat(t.trim().replace(/\./g, '').replace(',', '.'))

const inicial: Estado = {
  cliente: '',
  modulos: PREMISSAS_PADRAO.modulos,
  areaModulo: PREMISSAS_PADRAO.areaModulo,
  locacaoM2: PREMISSAS_PADRAO.locacaoM2,
  qtd: qtdInicial,
  ajustes: {},
  capexModulo: PREMISSAS_PADRAO.capexModulo,
  modulosFase1: PREMISSAS_PADRAO.modulosFase1,
  cenario: 'A',
  reducaoRenovacao: PREMISSAS_PADRAO.reducaoRenovacao,
  concessaoAnos: PREMISSAS_PADRAO.concessaoAnos,
}

function carregar(): Estado {
  try {
    const s = localStorage.getItem(CHAVE)
    if (s) return { ...inicial, ...JSON.parse(s) }
  } catch { /* sem armazenamento */ }
  return inicial
}

const lerHash = (): Vista => {
  const h = location.hash.slice(1) as Vista
  return VISTAS.includes(h) ? h : 'inicio'
}

const hoje = () => new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })
const emIframe = (() => { try { return window.self !== window.top } catch { return true } })()

function Campo({ id, rotulo, valor, onChange, passo = 0.01, prefixo, sufixo, min = 0 }: {
  id: string; rotulo: string; valor: number; onChange: (v: number) => void; passo?: number; prefixo?: string; sufixo?: string; min?: number
}) {
  return (
    <label className="campo" htmlFor={id}>
      <span>{rotulo}</span>
      <span className="campo-in">
        {prefixo && <i>{prefixo}</i>}
        <input id={id} type="number" inputMode="decimal" step={passo} min={min} value={Number.isFinite(valor) ? valor : 0}
          onChange={(e) => onChange(Math.max(min, parseFloat(e.target.value.replace(',', '.')) || 0))} />
        {sufixo && <i>{sufixo}</i>}
      </span>
    </label>
  )
}

export default function App() {
  const [e, setE] = useState<Estado>(carregar)
  const [vista, setVista] = useState<Vista>(lerHash)
  const [aberto, setAberto] = useState<string | null>(null)
  const [premissas, setPremissas] = useState(false)
  const [aviso, setAviso] = useState('')
  const [csvAberto, setCsvAberto] = useState(false)
  const [csvTexto, setCsvTexto] = useState('')
  const r = useMemo(() => calcular(e), [e])
  const emp = useMemo(() => empreendimento(e), [e])

  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(e)) } catch { /* ok */ } }, [e])
  useEffect(() => {
    const f = () => setVista(lerHash())
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  const ir = (v: Vista) => { location.hash = v; setVista(v); scrollTo({ top: 0, behavior: 'smooth' }) }
  const up = (p: Partial<Estado>) => setE((x) => ({ ...x, ...p }))
  const sel = selecionados(e)
  const setQtd = (id: string, n: number) => up({ qtd: { ...e.qtd, [id]: Math.max(0, Math.min(9999, Math.round(n) || 0)) } })
  const alternar = (id: string) => setQtd(id, qtdDe(e, id) > 0 ? 0 : qtdRefDe(e, id))
  const flash = (t: string) => { setAviso(t); setTimeout(() => setAviso(''), 2600) }

  const ajustar = (id: string, campo: 'custo' | 'markup' | 'qtdRef', v: number) => {
    const base = TABELA_PRECOS.find((l) => l.id === id)!
    const atual = { ...(e.ajustes[id] || {}) }
    if (v === base[campo]) delete atual[campo]; else atual[campo] = v
    const ajustes = { ...e.ajustes, [id]: atual }
    if (!Object.keys(atual).length) delete ajustes[id]
    up({ ajustes })
  }
  const csv = () => ['id;servico;unidade;custo_unitario;markup_pct;qtd_ref_modulo;preco_unitario;total_modulo;origem',
    ...SERVICOS.map((s) => { const l = linhaDe(e, s.id); const pu = precoUnit(l)
      return [s.id, s.nome, s.unidade[0], num(l.custo), num(l.markup, 0), l.qtdRef, num(pu), num(pu * l.qtdRef), l.origem].join(';') })].join('\n')
  const copiarCsv = async () => { try { await navigator.clipboard.writeText(csv()); flash('Tabela copiada (CSV com ponto e vírgula)') } catch { setCsvTexto(csv()); setCsvAberto(true) } }
  const importarCsv = () => {
    const ajustes = { ...e.ajustes }; let n = 0
    for (const linha of csvTexto.split(/\r?\n/).slice(1)) {
      const c = linha.split(';'); const base = TABELA_PRECOS.find((l) => l.id === c[0]?.trim())
      if (!base) continue
      const custo = numBR(c[3] || ''), markup = numBR(c[4] || ''), qtdRef = Math.round(numBR(c[5] || ''))
      const a: Record<string, number> = {}
      if (Number.isFinite(custo) && custo !== base.custo) a.custo = custo
      if (Number.isFinite(markup) && markup !== base.markup) a.markup = markup
      if (Number.isFinite(qtdRef) && qtdRef !== base.qtdRef) a.qtdRef = qtdRef
      if (Object.keys(a).length) ajustes[base.id] = a; else delete ajustes[base.id]
      n++
    }
    up({ ajustes }); flash(n ? `${n} linhas importadas` : 'Nenhuma linha reconhecida'); if (n) setCsvAberto(false)
  }

  const nomeCliente = e.cliente.trim() || 'Seu Cliente'
  const resumo = [
    `TQ Log · CD Simões Filho (BA)`,
    `Proposta de locação com Ecossistema de Serviços para ${nomeCliente}`,
    `${e.modulos} módulo(s) · ${num(r.area)} m²`,
    e.locacaoM2 ? `Locação base: ${brl(e.locacaoM2)}/m² · ${brl(r.baseMes)}/mês` : `Locação base: a informar`,
    `Ecossistema de Serviços: ${brl(r.ecoM2)}/m² · ${brl(r.ecoMes)}/mês`,
    `Serviços: ${r.itens.map((i) => `${i.nome} (${i.q} ${unid(i, i.q)}/módulo)`).join(', ') || 'nenhum selecionado'}`,
    e.locacaoM2 ? `Total: ${brl(r.totalM2)}/m² · ${brl(r.totalMes)}/mês` : `Total do Ecossistema: ${brl(r.ecoMes)}/mês (sem a locação)`,
    `Prazos a partir da assinatura: D+1 Internet + Wi-Fi; D+15 demais serviços.`,
    `Incentivo à Renovação: 20% a menos no Ecossistema a partir do mês 61 (locação não muda).`,
    `Valores estimados no momento, sujeitos a validação técnica e comercial. Válida por 30 dias.`,
  ].join('\n')
  const copiar = async () => {
    try { await navigator.clipboard.writeText(resumo); flash('Resumo copiado') } catch { flash('Não foi possível copiar aqui') }
  }

  const painel = (
    <aside className="painel" aria-label="Resultado da simulação">
      <div className="painel-fig">
        <Planta sel={sel} />
      </div>
      <ul className="chips-op">
        {SERVICOS.filter((s) => s.categoria === 'Operação e Suporte' || s.categoria === 'Implantação e Garantia').map((s) => (
          <li key={s.id} className={sel.includes(s.id) ? 'on' : ''}>{s.nome.replace(' (N1, N2 e N3)', '')}</li>
        ))}
      </ul>
      <div className="heroi">
        <span className="heroi-r">{e.locacaoM2 ? 'Valor total por m²' : 'Ecossistema de Serviços por m²'}</span>
        <strong>{brl(r.totalM2)}<small>/m²</small></strong>
        <span className="heroi-s">{brl(r.totalMes)} por mês · {num(r.area)} m²</span>
        {!e.locacaoM2 && <span className="heroi-s">Locação base não informada</span>}
      </div>
      <div className="barra-comp" aria-hidden="true">
        <span style={{ width: `${(e.locacaoM2 / (r.totalM2 || 1)) * 100}%` }} />
        <span className="eco" style={{ width: `${(r.ecoM2 / (r.totalM2 || 1)) * 100}%` }} />
      </div>
      <dl className="leg">
        <div><dt><b className="dot" />Locação base</dt><dd>{brl(e.locacaoM2)}/m²</dd></div>
        <div><dt><b className="dot eco" />Ecossistema de Serviços</dt><dd>+{brl(r.ecoM2)}/m²</dd></div>
      </dl>
      <p className="nota">Valores estimados no momento.</p>
    </aside>
  )

  if (vista === 'inicio') {
    return (
      <div className="inicio">
        <div className="inicio-foto" style={{ backgroundImage: `url(${capa})` }} role="img" aria-label="Docas do CD TQ Log em Simões Filho" />
        <div className="inicio-txt">
          <img src={logo} alt="TQ Log" className="logo" />
          <p className="local">CD Simões Filho · Região Metropolitana de Salvador (BA)</p>
          <h1>Galpão Triple A com Serviços: Simule o Ecossistema do Seu Módulo</h1>
          <p className="lead">Monte, serviço a serviço, a infraestrutura e o suporte que o seu inquilino aluga junto com o módulo, e veja na hora o valor por m² e a proposta pronta para compartilhar.</p>
          <form onSubmit={(ev) => { ev.preventDefault(); ir('modulo') }} className="inicio-form">
            <label htmlFor="cliente">Nome do cliente</label>
            <input id="cliente" placeholder="Ex.: Distribuidora Recôncavo" value={e.cliente} onChange={(ev) => up({ cliente: ev.target.value })} />
            <button className="btn">Iniciar Simulação</button>
          </form>
          <ul className="selos">
            <li>Cálculo em tempo real</li><li>Serviços à la carte</li><li>Proposta para compartilhar</li>
          </ul>
        </div>
      </div>
    )
  }

  const passoAtual = PASSOS.findIndex((p) => p.id === vista)
  const proximo = PASSOS[passoAtual + 1]

  return (
    <div className="app">
      <header className="topo">
        <button className="topo-logo" onClick={() => ir('inicio')} aria-label="Voltar ao início"><img src={logo} alt="TQ Log" /></button>
        <div className="topo-t">
          <strong>Simulador do Ecossistema de Serviços</strong>
          <span>{nomeCliente}</span>
        </div>
        <nav className="regua" aria-label="Etapas">
          {PASSOS.map((p, i) => (
            <a key={p.id} href={`#${p.id}`} className={vista === p.id ? 'atual' : i < passoAtual ? 'feito' : ''} aria-current={vista === p.id ? 'step' : undefined}>
              <b>{i + 1}</b>{p.nome}
            </a>
          ))}
        </nav>
        <div className="topo-acoes">
          <a href="#tabela" className={`btn-sec ${vista === 'tabela' ? 'ativo' : ''}`}>Tabela de Preços</a>
          <a href="#empreendimento" className={`btn-sec ${vista === 'empreendimento' ? 'ativo' : ''}`}>Visão TQ Log</a>
          <button className="btn-sec" onClick={() => setPremissas(true)}>Premissas</button>
        </div>
      </header>

      <main className={`grade ${vista === 'proposta' ? 'grade-doc' : ''} ${vista === 'tabela' ? 'grade-tab' : ''}`}>
        <section className="palco">
          {vista === 'modulo' && (
            <>
              <h2>Defina o Módulo</h2>
              <p className="sub">Quantos módulos o cliente vai alugar. A simulação usa o Galpão Modelo de 1.565,90 m² por módulo.</p>
              <div className="cartao">
                <span className="rot">Módulos</span>
                <div className="contador">
                  <button aria-label="Remover um módulo" onClick={() => up({ modulos: Math.max(1, e.modulos - 1) })}>−</button>
                  <output aria-live="polite"><strong>{e.modulos}</strong><span>{e.modulos > 1 ? 'módulos' : 'módulo'}</span></output>
                  <button aria-label="Adicionar um módulo" onClick={() => up({ modulos: Math.min(e.modulosFase1, e.modulos + 1) })}>+</button>
                </div>
                <p className="area">Área total: <b>{num(r.area)} m²</b> · {num(e.areaModulo)} m² por módulo</p>
                <div className="seg" role="group" aria-label="Área do módulo">
                  {AREAS_PRESET.map((a) => (
                    <button key={a.v} className={e.areaModulo === a.v ? 'on' : ''} onClick={() => up({ areaModulo: a.v })}>{a.nome}</button>
                  ))}
                </div>
                <p className="nota">Outra metragem pode ser digitada em Premissas.</p>
              </div>
              <div className="cartao">
                <Campo id="loc" rotulo="Locação base por m² (opcional)" prefixo="R$" sufixo="/m²" valor={e.locacaoM2} onChange={(v) => up({ locacaoM2: v })} passo={0.5} />
                <p className="dica">Para uma simulação mais próxima do real, informe o valor estimado do m² de locação. Com R$ 0,00, o simulador mostra só o Ecossistema de Serviços.</p>
                <div className="duo">
                  <div><span className="rot">Locação base mensal</span><strong>{brl(r.baseMes)}</strong></div>
                  <div><span className="rot">Locação anual</span><strong>{brl(r.baseAno)}</strong></div>
                </div>
              </div>
            </>
          )}

          {vista === 'ecossistema' && (
            <>
              <h2>Monte o Ecossistema de Serviços</h2>
              <p className="sub">Escolha à la carte e ajuste a quantidade de cada item por módulo: tudo pode ser contratado de forma unitária. Cada serviço acende na planta.</p>
              <div className="presets" role="group" aria-label="Combinações prontas">
                {PRESETS.map((p) => {
                  const ativo = SERVICOS.every((s) => (p.ids.includes(s.id) ? qtdDe(e, s.id) === qtdRefDe(e, s.id) : qtdDe(e, s.id) === 0))
                  return <button key={p.id} className={ativo ? 'on' : ''} onClick={() => up({ qtd: qtdPreset(e, p.ids) })}>{p.nome}</button>
                })}
                <button onClick={() => up({ qtd: qtdPreset(e, []) })}>Limpar</button>
              </div>
              {CATEGORIAS.map((cat) => (
                <div key={cat} className="cat">
                  <h3>{cat}</h3>
                  {SERVICOS.filter((s) => s.categoria === cat).map((s) => {
                    const q = qtdDe(e, s.id)
                    const on = q > 0
                    const pu = precoDe(e, s.id)
                    const exp = aberto === s.id
                    return (
                      <div key={s.id} className={`item ${on ? 'sel' : ''}`}>
                        <div className="item-l">
                          <button className="chk" role="checkbox" aria-checked={on} aria-label={`Contratar ${s.nome}`} onClick={() => alternar(s.id)}>
                            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3L15 6.5" /></svg>
                          </button>
                          <div className="item-t">
                            <span className="nome">{s.nome} <em className={s.prazo === 'D+1' ? 'd1' : ''}>{s.prazo}</em></span>
                            <span className="valores">{brl(pu)} por {s.unidade[0]}/mês{on && <> · <b>+{brl(pu * q * e.modulos)}/mês</b></>}</span>
                          </div>
                          <div className="qtd" role="group" aria-label={`Quantidade de ${s.nome} por módulo`}>
                            <button aria-label={`Remover uma unidade de ${s.nome}`} onClick={() => setQtd(s.id, q - 1)} disabled={q === 0}>−</button>
                            <input aria-label={`Quantidade de ${s.nome}`} inputMode="numeric" value={q} onChange={(ev) => setQtd(s.id, parseInt(ev.target.value.replace(/\D/g, '')) || 0)} />
                            <button aria-label={`Adicionar uma unidade de ${s.nome}`} onClick={() => setQtd(s.id, q + 1)}>+</button>
                          </div>
                          <button className={`seta ${exp ? 'ab' : ''}`} aria-expanded={exp} aria-label={`${exp ? 'Ocultar' : 'Ver'} descrição de ${s.nome}`} onClick={() => setAberto(exp ? null : s.id)}>
                            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5l5 5 5-5" /></svg>
                          </button>
                        </div>
                        {exp && (
                          <div className="item-d">
                            <p>{s.descricao}</p>
                            <ul>{s.beneficios.map((b) => <li key={b}>{b}</li>)}</ul>
                            <p className="imp">Referência do Galpão Modelo: {qtdRefDe(e, s.id)} {unid(s, qtdRefDe(e, s.id))} por módulo. Impacto mensal: <b>{brl(pu * q * e.modulos)}</b> ({q} {unid(s, q)} × {e.modulos} {e.modulos > 1 ? 'módulos' : 'módulo'})</p>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
              <p className="nota">Quantidade por módulo. Preço por unidade estimado a partir do Ecossistema completo do Galpão Modelo ({brl(r.completoMes)}/mês por módulo, {brl(r.completoM2)}/m²). As quantidades de referência de câmeras (32) e pontos de rede (48) vêm do estudo; as demais são estimativas. Valores estimados no momento.</p>
            </>
          )}

          {vista === 'comparativo' && (
            <>
              <h2>Galpão Convencional × Triple A com Serviços</h2>
              <p className="sub">O mesmo módulo, com e sem o Ecossistema de Serviços, para {num(r.area)} m².</p>
              <div className="versus">
                <div className="cartao">
                  <span className="rot">Galpão convencional</span>
                  <strong className="big">{brl(e.locacaoM2)}<small>/m²</small></strong>
                  <p>{brl(r.baseMes)} por mês</p>
                  <p className="nota">O inquilino contrata internet, rede, segurança e suporte por conta própria, com vários fornecedores.</p>
                </div>
                <div className="cartao destaque">
                  <span className="rot">Triple A com Ecossistema</span>
                  <strong className="big">{brl(r.totalM2)}<small>/m²</small></strong>
                  <p>{brl(r.totalMes)} por mês · {r.itens.length} {r.itens.length === 1 ? 'serviço' : 'serviços'}</p>
                  {!e.locacaoM2 && <p className="nota">Locação base não informada: valor só do Ecossistema.</p>}
                  <p className="nota">Um Gestor Único de Relacionamento, equipe de campo residente no CD e suporte 24x7 quando contratado.</p>
                </div>
              </div>
              <div className="cartao">
                <h3>Composição do Valor por m²</h3>
                <div className="linhas">
                  <div className="linha"><span>Locação base</span><i style={{ width: `${(e.locacaoM2 / (r.totalM2 || 1)) * 100}%` }} /><b>{brl(e.locacaoM2)}</b></div>
                  {r.itens.map((i) => (
                    <div className="linha eco" key={i.id}><span>{i.nome}</span><i style={{ width: `${Math.max(0.6, (i.m2 / (r.totalM2 || 1)) * 100)}%` }} /><b>{brl(i.m2)}</b></div>
                  ))}
                  <div className="linha tot"><span>Total por m²</span><b>{brl(r.totalM2)}</b></div>
                </div>
                <p className="nota">{e.locacaoM2 ? `O Ecossistema agrega ${pct(r.valorizacao)} sobre a locação base por m².` : 'Informe a locação base na etapa Módulo para ver quanto o Ecossistema agrega ao m².'}</p>
              </div>
              <div className="cartao">
                <h3>Mobilização a partir da Assinatura</h3>
                <ol className="tempo">
                  <li><b>D+1</b><span>{r.d1.length ? r.d1.map((i) => i.nome).join(', ') : 'Internet + Wi-Fi não selecionado'}<small>Só internet e Wi-Fi no módulo, para acompanhar obra e mudança.</small></span></li>
                  <li><b>D+15</b><span>{r.d15.length ? r.d15.map((i) => i.nome).join(', ') : 'Nenhum outro serviço selecionado'}<small>Todo o restante do Ecossistema contratado.</small></span></li>
                </ol>
              </div>
              <div className="cartao">
                <h3>Incentivo à Renovação no Mês 61</h3>
                <div className="duo trio">
                  <div><span className="rot">Ecossistema, meses 1 a 60</span><strong>{brl(r.ecoMes)}/mês</strong></div>
                  <div><span className="rot">A partir do mês 61</span><strong className="verde">{brl(r.ecoMesRenov)}/mês</strong></div>
                  <div><span className="rot">Economia por ano</span><strong>{brl(r.economiaRenovAno)}</strong></div>
                </div>
                <p className="nota">Redução de {pct(e.reducaoRenovacao, 0)} só sobre o Ecossistema de Serviços, na renovação após 5 anos. A locação não muda.</p>
              </div>
              <div className="cartao">
                <h3>Projeção Anual</h3>
                <div className="duo trio">
                  <div><span className="rot">Convencional</span><strong>{brl(r.baseAno)}</strong></div>
                  <div><span className="rot">Com Ecossistema</span><strong>{brl(r.totalAno)}</strong></div>
                  <div><span className="rot">Ecossistema no ano</span><strong className="verde">+{brl(r.ecoAno)}</strong></div>
                </div>
              </div>
            </>
          )}

          {vista === 'proposta' && (
            <article className="doc">
              <header className="doc-topo">
                <img src={logo} alt="TQ Log" />
                <span>CD Simões Filho · BA</span>
              </header>
              <div className="doc-corpo">
                <p className="rot">Proposta comercial · {hoje()}</p>
                <h2>Locação com Ecossistema de Serviços</h2>
                <p className="doc-cli">{nomeCliente}</p>
                <div className="doc-total">
                  <div><span className="rot">{e.locacaoM2 ? 'Valor mensal estimado' : 'Ecossistema mensal estimado'}</span><strong>{brl(r.totalMes)}</strong></div>
                  <div><span className="rot">Valor por m²</span><strong>{brl(r.totalM2)}</strong></div>
                  <div><span className="rot">Projeção anual</span><strong>{brl(r.totalAno)}</strong></div>
                </div>
                <table className="tab">
                  <tbody>
                    <tr><th scope="row">Módulos</th><td>{e.modulos}</td></tr>
                    <tr><th scope="row">Área total</th><td>{num(r.area)} m²</td></tr>
                    <tr><th scope="row">Locação base</th><td>{e.locacaoM2 ? `${brl(e.locacaoM2)}/m² · ${brl(r.baseMes)}/mês` : 'A informar'}</td></tr>
                    <tr><th scope="row">Ecossistema de Serviços</th><td>{brl(r.ecoM2)}/m² · {brl(r.ecoMes)}/mês</td></tr>
                  </tbody>
                </table>
                <h3>Serviços Contratados</h3>
                {r.itens.length ? (
                  <table className="tab serv">
                    <thead><tr><th>Serviço</th><th className="n">Qtd./módulo</th><th>Prazo</th><th className="n">R$/mês</th></tr></thead>
                    <tbody>
                      {r.itens.map((i) => (
                        <tr key={i.id}><td>{i.nome}<small>{i.descricao}</small></td><td className="n">{i.q} {unid(i, i.q)}</td><td>{i.prazo}</td><td className="n">{num(i.mes)}</td></tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p className="nota">Nenhum serviço selecionado. <a href="#ecossistema">Monte o Ecossistema</a>.</p>}
                <h3>Condições</h3>
                <ul className="cond">
                  <li>Prazos contados da assinatura: D+1 somente Internet + Wi-Fi no módulo; D+15 todos os demais serviços contratados.</li>
                  <li>Incentivo à Renovação: {pct(e.reducaoRenovacao, 0)} a menos no Ecossistema de Serviços a partir do mês 61. A locação não muda.</li>
                  <li>Gestor Único de Relacionamento para todos os serviços, com equipe de campo residente no CD.</li>
                  <li>Valores estimados no momento, sujeitos a validação técnica e comercial. IPTU, condomínio e seguro conforme condições da TQ Log.</li>
                  <li>Proposta válida por 30 dias, sujeita à disponibilidade de módulos.</li>
                </ul>
              </div>
              <div className="doc-acoes">
                <button className="btn" onClick={copiar}>Copiar Resumo</button>
                <a className="btn-sec" href={`https://wa.me/?text=${encodeURIComponent(resumo)}`} target="_blank" rel="noopener">Enviar pelo WhatsApp</a>
                {!emIframe && <button className="btn-sec" onClick={() => { try { print() } catch { /* bloqueado */ } }}>Imprimir ou Salvar PDF</button>}
                <a className="btn-sec" href="#ecossistema">Revisar Serviços</a>
                <button className="btn-sec" onClick={() => { setE({ ...e, cliente: '', qtd: inicial.qtd, modulos: 1 }); ir('inicio') }}>Nova Simulação</button>
              </div>
            </article>
          )}

          {vista === 'empreendimento' && (
            <>
              <p className="interno">Uso interno TQ Log · não compartilhar com o inquilino</p>
              <h2>Visão do Empreendimento</h2>
              <p className="sub">Projeção da Fase 1 com o Ecossistema selecionado em todos os módulos. Receita bruta, sem tributos; base de faturamento dos percentuais a definir em reunião de trabalho.</p>
              <div className="seg cen" role="group" aria-label="Cenário de parceria">
                {CENARIOS.map((c) => <button key={c.id} className={e.cenario === c.id ? 'on' : ''} onClick={() => up({ cenario: c.id })}>{c.nome}</button>)}
              </div>
              <p className="nota">{emp.c.resumo}</p>
              <div className="cartao">
                <div className="duo">
                  <Campo id="mf1" rotulo="Módulos na projeção" valor={e.modulosFase1} passo={1} min={1} onChange={(v) => up({ modulosFase1: Math.round(v) })} />
                  <Campo id="capex" rotulo="CAPEX por módulo" prefixo="R$" valor={e.capexModulo} passo={100} onChange={(v) => up({ capexModulo: v })} />
                </div>
              </div>
              <div className="kpis">
                <div><span className="rot">Receita do Ecossistema por módulo</span><strong>{brl(emp.receitaModulo)}<small>/mês</small></strong></div>
                <div><span className="rot">Receita da Fase 1 ({e.modulosFase1} módulos)</span><strong>{brl(emp.receitaFase)}<small>/mês</small></strong></div>
                <div className="destaque"><span className="rot">Participação TQ Log ({pct(emp.c.participacao, 0)})</span><strong>{brl(emp.partMes)}<small>/mês</small></strong><span>{brl(emp.partAno)} por ano</span></div>
                <div><span className="rot">Participação em {e.concessaoAnos} anos</span><strong>{brl(emp.partConcessao)}</strong><span>com a redução do mês 61</span></div>
                <div><span className="rot">CAPEX da Fase 1</span><strong>{brl(emp.capexTotal)}</strong><span>TQ Log investe {brl(emp.capexTQ)}</span></div>
                <div><span className="rot">Retorno do CAPEX da TQ Log</span><strong>{emp.capexTQ ? `${num(emp.payback, 1)} meses` : 'Sem investimento'}</strong><span>{emp.capexTQ ? 'pela participação, sem tributos' : 'Infoxtec investe 100%'}</span></div>
              </div>
              <div className="cartao">
                <h3>Valorização do m²</h3>
                {e.locacaoM2 ? <p>A locação vai de <b>{brl(e.locacaoM2)}</b> para <b>{brl(r.totalM2)}</b> por m² com o Ecossistema selecionado (+{pct(r.valorizacao)}).</p> : <p>O Ecossistema selecionado soma <b>{brl(r.ecoM2)}</b> por m². Informe a locação base para ver a valorização percentual.</p>}
                <p className="nota">Parceria 100% white label: o inquilino vê só a marca TQ Log. Contrato BTS, Lei 8.245/91, art. 54-A. Valores estimados no momento.</p>
              </div>
            </>
          )}

          {vista === 'tabela' && (
            <>
              <h2>Tabela de Preços do Ecossistema</h2>
              <p className="sub">Revise custo, markup e quantidade de cada item. O preço por unidade é custo × (1 + markup). As células alteradas ficam destacadas e são salvas neste navegador. Valores estimados no momento.</p>
              <div className="scroll tab-wrap">
                <table className="tab tp">
                  <thead>
                    <tr><th>Item</th><th>Unidade</th><th className="n">Custo unit. (R$/mês)</th><th className="n">Markup (%)</th><th className="n">Preço unit. (R$/mês)</th><th className="n">Qtd. por módulo</th><th className="n">Total por módulo</th><th>Origem do número</th></tr>
                  </thead>
                  <tbody>
                    {SERVICOS.map((s) => {
                      const l = linhaDe(e, s.id); const pu = precoUnit(l); const aj = e.ajustes[s.id] || {}
                      const cel = (campo: 'custo' | 'markup' | 'qtdRef', passo: number) => (
                        <td className={`n ${aj[campo] !== undefined ? 'ed' : ''}`}>
                          <input type="number" inputMode="decimal" step={passo} min={0} aria-label={`${campo === 'custo' ? 'Custo unitário' : campo === 'markup' ? 'Markup' : 'Quantidade por módulo'} de ${s.nome}`}
                            value={l[campo]} onChange={(ev) => ajustar(s.id, campo, Math.max(0, campo === 'qtdRef' ? Math.round(+ev.target.value || 0) : +ev.target.value || 0))} />
                        </td>
                      )
                      return (
                        <tr key={s.id}>
                          <td><b>{s.nome}</b><small>{s.categoria}</small></td>
                          <td>{s.unidade[0]}</td>
                          {cel('custo', 0.01)}
                          {cel('markup', 1)}
                          <td className="n"><b>{num(pu)}</b></td>
                          {cel('qtdRef', 1)}
                          <td className="n">{num(pu * l.qtdRef)}</td>
                          <td className="orig">{l.origem}</td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr><th colSpan={6}>Ecossistema completo por módulo · custo {brl(r.custoCompletoMes)}</th><th className="n">{brl(r.completoMes)}</th><th>{brl(r.completoM2)}/m² no Galpão Modelo</th></tr>
                  </tfoot>
                </table>
              </div>
              <div className="doc-acoes tab-acoes">
                <button className="btn" onClick={copiarCsv}>Copiar Tabela (CSV)</button>
                <button className="btn-sec" onClick={() => { setCsvTexto(csv()); setCsvAberto(!csvAberto) }}>{csvAberto ? 'Fechar Importação' : 'Colar Tabela Revisada'}</button>
                <button className="btn-sec" onClick={() => up({ ajustes: {} })} disabled={!Object.keys(e.ajustes).length}>Restaurar Valores Padrão</button>
                <a className="btn-sec" href="#ecossistema">Voltar ao Ecossistema</a>
              </div>
              {csvAberto && (
                <div className="cartao">
                  <label htmlFor="csv" className="rot">Cole aqui a tabela revisada (mesmo formato do CSV copiado, separado por ponto e vírgula). As colunas lidas são custo_unitario, markup_pct e qtd_ref_modulo.</label>
                  <textarea id="csv" className="csv" value={csvTexto} onChange={(ev) => setCsvTexto(ev.target.value)} spellCheck={false} />
                  <button className="btn" onClick={importarCsv}>Aplicar Tabela</button>
                </div>
              )}
              <p className="nota">No código, os mesmos valores ficam em um único arquivo: src/tabela-precos.ts. As quantidades por módulo valem para as combinações prontas; no Ecossistema cada item continua com quantidade livre.</p>
            </>
          )}

          {proximo && (
            <div className="prox">
              <button className="btn" onClick={() => ir(proximo.id)}>{proximo.id === 'ecossistema' ? 'Selecionar Serviços' : proximo.id === 'comparativo' ? 'Ver Comparativo' : 'Gerar Proposta'}</button>
            </div>
          )}
        </section>
        {vista !== 'proposta' && vista !== 'tabela' && painel}
      </main>

      <div className="barra-movel" aria-hidden={vista === 'proposta'}>
        <span>{num(r.area)} m²<small>{brl(r.totalM2)}/m²</small></span>
        <strong>{brl(r.totalMes)}<small>/mês</small></strong>
      </div>

      {premissas && (
        <div className="gaveta-fundo" onClick={() => setPremissas(false)}>
          <div className="gaveta" role="dialog" aria-modal="true" aria-label="Premissas" onClick={(ev) => ev.stopPropagation()}>
            <div className="gaveta-t"><h2>Premissas</h2><button className="btn-sec" onClick={() => setPremissas(false)}>Fechar</button></div>
            <p className="nota">Todos os valores são estimados no momento e ficam salvos neste navegador.</p>
            <Campo id="p-area" rotulo="Área do módulo" sufixo="m²" valor={e.areaModulo} onChange={(v) => up({ areaModulo: v })} />
            <Campo id="p-loc" rotulo="Locação base (opcional)" prefixo="R$" sufixo="/m²" valor={e.locacaoM2} onChange={(v) => up({ locacaoM2: v })} />
            <Campo id="p-red" rotulo="Incentivo à Renovação (mês 61)" sufixo="%" passo={1} valor={Math.round(e.reducaoRenovacao * 100)} onChange={(v) => up({ reducaoRenovacao: Math.min(100, v) / 100 })} />
            <h3>Preços e Quantidades</h3>
            <p className="nota">Custo, markup e quantidade de cada item ficam na Tabela de Preços.</p>
            <a className="btn" href="#tabela" onClick={() => setPremissas(false)}>Abrir Tabela de Preços</a>
            <p className="area">Ecossistema completo do Galpão Modelo: <b>{brl(r.completoMes)}/mês</b> por módulo ({brl(r.completoM2)}/m²)</p>
            <button className="btn-sec" onClick={() => up({ areaModulo: inicial.areaModulo, locacaoM2: inicial.locacaoM2, reducaoRenovacao: inicial.reducaoRenovacao })}>Restaurar Padrões</button>
          </div>
        </div>
      )}
      {aviso && <div className="aviso" role="status">{aviso}</div>}
    </div>
  )
}
