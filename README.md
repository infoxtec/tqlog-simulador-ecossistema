# Simulador do Ecossistema de Serviços · TQ Log

Simulador web para o CD TQ Log Simões Filho (Região Metropolitana de Salvador, BA): o time comercial monta, serviço a serviço, o Ecossistema de Serviços que o inquilino contrata junto com a locação do módulo, e vê na hora o valor por m², o comparativo com o galpão convencional e uma proposta pronta para compartilhar.

Inspirado no fluxo do app de referência (início → base → adicionais → comparativo → proposta), com nova comunicação visual na identidade TQ Log e linguagem do mercado de locação corporativa Triple A.

## Etapas

1. **Módulo**: quantidade de módulos (Galpão Modelo de 1.565,90 m²) e locação base por m², opcional e padrão R$ 0,00.
2. **Ecossistema**: serviços à la carte em 4 grupos, cada um com quantidade unitária por módulo e descrição aberta pela seta; combinações prontas (Essencial, Operação Segura, Ecossistema Completo). Cada serviço acende na planta do módulo.
3. **Comparativo**: convencional × Triple A com serviços, composição do m², mobilização D+1/D+15, Incentivo à Renovação no mês 61 e projeção anual.
4. **Proposta**: documento com a marca TQ Log (white label), copiar resumo, enviar pelo WhatsApp e imprimir/salvar PDF.
5. **Tabela de Preços**: custo unitário, markup, preço unitário, quantidade por módulo e origem de cada número, editáveis em tabela, com copiar e colar em CSV (ponto e vírgula).
6. **Visão TQ Log** (uso interno): Fase 1, Cenários A/B/C, participação da TQ Log, CAPEX e retorno.

O painel **Premissas** edita área, locação e incentivo de renovação. Preços e quantidades ficam na **Tabela de Preços** (tela) e, no código, em um único arquivo: [`src/tabela-precos.ts`](src/tabela-precos.ts). Tudo fica salvo no navegador.

## Premissas (estimadas no momento)

| Premissa | Valor | Origem |
| --- | --- | --- |
| Galpão Modelo | 1.565,90 m² por módulo | Histórico do projeto §2.1 |
| Locação base | padrão R$ 0,00 (usuário informa; exemplo do estudo: R$ 29,00/m²) | Histórico §2.2; valor a critério da TQ Log |
| Ecossistema completo | R$ 7,48/m² (≈ R$ 11.715,28/mês por módulo) | Premissa estimada |
| Preço por unidade | custo × (1 + markup de 30%) | Câmera, ponto de rede, switch, alarme, sonorização e desktop: app de referência. Demais itens: rateio de R$ 7,48/m² |
| Quantidade por módulo | 32 câmeras e 48 pontos (estudo); demais estimadas | `src/tabela-precos.ts` |
| CAPEX | R$ 168.700 por módulo | Histórico §2.1 |
| Fase 1 | 31 módulos | Histórico §2.1 |
| Cenários | A 5% (Infoxtec investe 100%, 15 anos); B 55%; C 45% (50/50) | Histórico §3 |
| Incentivo à Renovação | 20% no mês 61, só sobre o Ecossistema | Decisão de 29/11/2026 |
| Prazos | D+1 Internet + Wi-Fi; D+15 o restante, da assinatura | Diretrizes §7 |

Diferença de arredondamento: 7,48 × 1.565,90 = R$ 11.712,93/mês; o estudo usa R$ 11.715,28 (≈ R$ 7,4815/m²).

## Desenvolvimento

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # saída em dist/ (Vercel: framework Vite, output dist)
npm run build:single # um único index.html em dist-single/ (prévia offline)
```

Stack: Vite + React + TypeScript, CSS puro, fonte Montserrat.
