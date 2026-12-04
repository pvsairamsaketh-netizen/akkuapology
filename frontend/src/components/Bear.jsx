// Hand-drawn SVG Bubu (white bear with a pink bow) & Dudu (brown bear).
const PALETTE = {
  bubu: { fur: '#fffdf8', inner: '#ffc4d3', muzzle: '#fff3ea', belly: '#fff0f4', line: '#3a2a2c' },
  dudu: { fur: '#b07a52', inner: '#e9b48c', muzzle: '#ecc9a6', belly: '#d9a57c', line: '#3a2417' },
}

function heart(x, y, s = 1) {
  return `M ${x} ${y + 6 * s} C ${x - 13 * s} ${y - 3 * s}, ${x - 7 * s} ${y - 13 * s}, ${x} ${y - 5 * s} C ${x + 7 * s} ${y - 13 * s}, ${x + 13 * s} ${y - 3 * s}, ${x} ${y + 6 * s} Z`
}

function Eyes({ mood, c }) {
  const line = { stroke: c.line, strokeWidth: 4.5, fill: 'none', strokeLinecap: 'round' }
  switch (mood) {
    case 'happy':
    case 'hug':
      return (
        <g {...line}>
          <path d="M69 95 Q78 84 87 95" />
          <path d="M113 95 Q122 84 131 95" />
        </g>
      )
    case 'closed':
      return (
        <g {...line}>
          <path d="M69 90 Q78 98 87 90" />
          <path d="M113 90 Q122 98 131 90" />
        </g>
      )
    case 'angry':
      return (
        <g>
          <path d="M64 77 L89 87" {...line} />
          <path d="M136 77 L111 87" {...line} />
          <ellipse cx="79" cy="95" rx="6.5" ry="4" fill={c.line} />
          <ellipse cx="121" cy="95" rx="6.5" ry="4" fill={c.line} />
        </g>
      )
    case 'sad':
      return (
        <g>
          <path d="M66 82 L88 76" {...line} />
          <path d="M134 82 L112 76" {...line} />
          <circle cx="78" cy="94" r="7" fill={c.line} />
          <circle cx="122" cy="94" r="7" fill={c.line} />
          <circle cx="75.5" cy="91" r="2.4" fill="#fff" />
          <circle cx="119.5" cy="91" r="2.4" fill="#fff" />
        </g>
      )
    case 'puppy':
      return (
        <g className="shimmer">
          <circle cx="78" cy="93" r="12" fill={c.line} />
          <circle cx="122" cy="93" r="12" fill={c.line} />
          <circle cx="74" cy="88" r="4.5" fill="#fff" />
          <circle cx="118" cy="88" r="4.5" fill="#fff" />
          <circle cx="82" cy="97" r="2" fill="#fff" />
          <circle cx="126" cy="97" r="2" fill="#fff" />
        </g>
      )
    case 'love':
      return (
        <g className="love-eyes" fill="#ff3d71" stroke={c.line} strokeWidth="1.5">
          <path d={heart(78, 94, 0.9)} />
          <path d={heart(122, 94, 0.9)} />
        </g>
      )
    default:
      return (
        <g className="blink">
          <circle cx="78" cy="93" r="7" fill={c.line} />
          <circle cx="122" cy="93" r="7" fill={c.line} />
          <circle cx="75.5" cy="90.5" r="2.4" fill="#fff" />
          <circle cx="119.5" cy="90.5" r="2.4" fill="#fff" />
        </g>
      )
  }
}

function Mouth({ mood, c }) {
  const p = { stroke: c.line, strokeWidth: 3.5, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' }
  switch (mood) {
    case 'sad':
      return <path d="M90 124 Q100 115 110 124" {...p} />
    case 'angry':
      return <path d="M93 122 Q100 117 107 122" {...p} />
    case 'puppy':
      return <path d="M91 120 Q95.5 116 100 120 Q104.5 124 109 120" {...p} />
    case 'happy':
    case 'love':
    case 'hug':
      return <path d="M88 114 Q100 133 112 114 Z" fill="#ff6f91" stroke={c.line} strokeWidth="3" strokeLinejoin="round" />
    default:
      return <path d="M100 107 L100 113 M90 113 Q95 119 100 113 Q105 119 110 113" {...p} />
  }
}

export default function Bear({ kind = 'dudu', mood = 'normal', arms = 'down', className = '', style }) {
  const c = PALETTE[kind]
  const stroke = { stroke: c.line, strokeWidth: 3.5 }
  return (
    <svg viewBox="0 0 200 232" className={`bear bear-${kind} mood-${mood} arms-${arms} ${className}`} style={style} aria-hidden>
      <ellipse cx="100" cy="226" rx="62" ry="6" fill="rgba(0,0,0,.18)" />
      <ellipse cx="72" cy="214" rx="20" ry="11" fill={c.fur} {...stroke} />
      <ellipse cx="128" cy="214" rx="20" ry="11" fill={c.fur} {...stroke} />
      <g className="body">
        <ellipse cx="100" cy="168" rx="54" ry="47" fill={c.fur} {...stroke} />
        <ellipse cx="100" cy="176" rx="31" ry="26" fill={c.belly} />
      </g>
      <g className="arm arm-l">
        <ellipse cx="54" cy="164" rx="14" ry="25" transform="rotate(24 54 164)" fill={c.fur} {...stroke} />
      </g>
      <g className="arm arm-r">
        <ellipse cx="146" cy="164" rx="14" ry="25" transform="rotate(-24 146 164)" fill={c.fur} {...stroke} />
      </g>
      <g className="head">
        <circle cx="50" cy="46" r="20" fill={c.fur} {...stroke} />
        <circle cx="50" cy="46" r="10" fill={c.inner} />
        <circle cx="150" cy="46" r="20" fill={c.fur} {...stroke} />
        <circle cx="150" cy="46" r="10" fill={c.inner} />
        <ellipse cx="100" cy="92" rx="64" ry="56" fill={c.fur} {...stroke} />
        <ellipse cx="100" cy="111" rx="21" ry="15" fill={c.muzzle} />
        <ellipse cx="59" cy="112" rx="11" ry="6.5" fill="#ff8fab" opacity={mood === 'angry' ? 0.85 : 0.55} />
        <ellipse cx="141" cy="112" rx="11" ry="6.5" fill="#ff8fab" opacity={mood === 'angry' ? 0.85 : 0.55} />
        <Eyes mood={mood} c={c} />
        <ellipse cx="100" cy="103" rx="6.5" ry="4.5" fill={c.line} />
        <Mouth mood={mood} c={c} />
        {kind === 'bubu' && (
          <g transform="translate(146 28) rotate(18)">
            <path d="M0 0 L-17 -11 L-17 11 Z" fill="#ff6b98" stroke={c.line} strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M0 0 L17 -11 L17 11 Z" fill="#ff6b98" stroke={c.line} strokeWidth="2.5" strokeLinejoin="round" />
            <circle r="5" fill="#ff4f86" stroke={c.line} strokeWidth="2" />
          </g>
        )}
        {mood === 'angry' && (
          <text x="140" y="76" fontSize="28" className="anger-mark">💢</text>
        )}
        {mood === 'sad' && (
          <g className="tears">
            <ellipse className="tear t1" cx="74" cy="104" rx="4.5" ry="7" fill="#8fd3ff" />
            <ellipse className="tear t2" cx="126" cy="104" rx="4.5" ry="7" fill="#8fd3ff" />
          </g>
        )}
      </g>
    </svg>
  )
}
