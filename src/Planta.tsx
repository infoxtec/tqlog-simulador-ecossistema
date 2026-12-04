// Planta esquemática de um módulo: cada serviço contratado "acende" na planta.
interface Props { sel: string[] }

const cams: [number, number][] = [
  [52, 112], [52, 182], [140, 42], [230, 42], [320, 42], [428, 42], [428, 112], [428, 182],
  [120, 238], [220, 238], [320, 238], [410, 238],
]
const docas = Array.from({ length: 9 }, (_, i) => 70 + i * 40)
const falantes: [number, number][] = [[200, 95], [330, 95], [200, 185], [330, 185]]

export default function Planta({ sel }: Props) {
  const on = (id: string) => (sel.includes(id) ? 'on' : 'off')
  return (
    <svg viewBox="0 0 480 300" className="planta" role="img" aria-label="Planta esquemática do módulo com os serviços contratados acesos">
      <defs>
        <pattern id="piso" width="16" height="16" patternUnits="userSpaceOnUse">
          <path d="M16 0H0V16" fill="none" className="piso-l" />
        </pattern>
      </defs>
      {/* perímetro do alarme */}
      <rect x="30" y="20" width="420" height="240" rx="3" className={`alarme ${on('alarme')}`} />
      {/* módulo */}
      <rect x="42" y="32" width="396" height="216" className="modulo" />
      <rect x="42" y="32" width="396" height="216" fill="url(#piso)" />
      {/* escritório */}
      <rect x="42" y="32" width="104" height="76" className="escritorio" />
      <text x="94" y="126" className="lbl" textAnchor="middle">Escritório</text>
      <text x="300" y="146" className="lbl lbl-g" textAnchor="middle">Armazenagem</text>
      {/* docas */}
      {docas.map((x) => <rect key={x} x={x} y="244" width="26" height="10" className="doca" />)}
      <text x="240" y="284" className="lbl" textAnchor="middle">Docas</text>
      {/* rack */}
      <rect x="54" y="42" width="14" height="20" className={`rack ${sel.length ? 'on' : 'off'}`} />
      {/* fibra óptica */}
      <path d="M0 52 H54" className={`fibra ${on('fibra')}`} />
      {/* link redundante */}
      <path d="M100 0 V24 H76 V42 H68" className={`link ${on('link')}`} />
      {/* cabeamento estruturado */}
      <g className={`cabo ${on('cabeamento')}`}>
        <path d="M68 52 H136 M80 52 V92 M104 52 V92 M128 52 V92 M68 62 H150 V200 H420" />
        {[80, 104, 128].flatMap((x) => [64, 78, 92].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="2.6" />))}
        {[190, 250, 310, 370, 420].map((x) => <circle key={x} cx={x} cy="200" r="2.6" />)}
      </g>
      {/* internet + wi-fi */}
      <g className={`wifi ${on('internet')}`}>
        {[[118, 74], [270, 120], [380, 175]].map(([x, y]) => (
          <g key={`${x}`} transform={`translate(${x} ${y})`}>
            <circle r="3" />
            <path d="M-9 -6 A11 11 0 0 1 9 -6 M-15 -11 A18 18 0 0 1 15 -11" />
          </g>
        ))}
      </g>
      {/* sonorização */}
      <g className={`som ${on('som')}`}>
        {falantes.map(([x, y]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
            <circle r="7" /><circle r="2.5" className="mi" />
          </g>
        ))}
      </g>
      {/* cftv */}
      <g className={`cftv ${on('cftv')}`}>
        {cams.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.2" />)}
      </g>
    </svg>
  )
}
