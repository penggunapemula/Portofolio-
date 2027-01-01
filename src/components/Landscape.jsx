// Pemandangan senja buatan (dipakai jika hero-bg.jpg / cta-bg.jpg belum ada).
const rand = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647

// Barisan tajuk pohon sebagai satu path.
function treeLine(seed, baseY, size, step, hill = 0) {
  const r = rand(seed)
  let d = `M0 600 L0 ${baseY}`
  let x = 0
  while (x < 1600) {
    const w = step * (0.6 + r() * 0.8)
    const h = size * (0.4 + r())
    const y = baseY + Math.sin(x / 260 + seed) * hill
    if (r() > 0.86) d += ` L${x} ${y} L${x + w * 0.5} ${y - h * 2.1} L${x + w} ${y}`
    else d += ` C${x - w * 0.15} ${y - h} ${x + w * 0.3} ${y - h * 1.35} ${x + w * 0.5} ${y - h} C${x + w * 0.8} ${y - h * 1.35} ${x + w * 1.15} ${y - h * 0.7} ${x + w} ${y}`
    x += w
  }
  return `${d} L1600 600 Z`
}

const layers = [
  { d: treeLine(7, 345, 10, 18, 10), fill: '#b7a6e0', o: 0.75 },
  { d: treeLine(19, 385, 18, 28, 14), fill: '#8d74c4', o: 0.9 },
  { d: treeLine(31, 440, 28, 40, 16), fill: '#62489f', o: 1 },
  { d: treeLine(43, 505, 38, 54, 18), fill: '#412d77', o: 1 },
  { d: treeLine(59, 575, 46, 70, 14), fill: '#21164a', o: 1 },
]

export function Dusk({ className }) {
  return (
    <svg className={`dusk ${className}`} viewBox="0 0 1600 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop className="sky-a" offset="0" stopColor="#ffffff" />
          <stop className="sky-b" offset=".35" stopColor="#cfd2ff" />
          <stop className="sky-c" offset=".6" stopColor="#ffc0a8" />
          <stop className="sky-d" offset="1" stopColor="#ff9d6c" />
        </linearGradient>
        <radialGradient id="sun" cx="90" cy="315" r="520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff6d8" />
          <stop offset=".08" stopColor="#ffd98a" />
          <stop offset=".35" stopColor="#f2a94a" stopOpacity=".55" />
          <stop offset="1" stopColor="#f2a94a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe3dc" stopOpacity="0" />
          <stop offset=".5" stopColor="#ffe3dc" stopOpacity=".6" />
          <stop offset="1" stopColor="#ffe3dc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </linearGradient>
      </defs>
      <rect width="1600" height="600" fill="url(#sky)" />
      <path d="M0 330 C200 290 330 320 520 300 S900 270 1100 305 S1450 280 1600 300 V600 H0Z" fill="#c9b0e4" opacity=".7" />
      {layers.map((l, i) => (
        <g key={i}>
          <path d={l.d} fill={l.fill} opacity={l.o} />
          {i < 4 && <rect x="0" y={300 + i * 56} width="1600" height="90" fill="url(#mist)" opacity={0.85 - i * 0.18} />}
        </g>
      ))}
      <rect width="1600" height="600" fill="url(#sun)" style={{ mixBlendMode: 'screen' }} />
      <rect y="440" width="1600" height="160" fill="url(#shade)" />
    </svg>
  )
}

// Lapisan depan CTA: pucuk pohon dan pagar balkon yang menimpa kartu.
export function Treeline({ className }) {
  return (
    <svg className={`treeline ${className}`} viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <path d={treeLine(11, 105, 40, 48, 14)} fill="#8466c4" />
      <path d={treeLine(23, 190, 40, 60, 18)} fill="#553d96" />
      <path d={treeLine(37, 295, 34, 52, 12)} fill="#2e2063" />
      <rect y="300" width="1600" height="120" fill="#f3f1fc" opacity=".32" />
      <rect y="296" width="1600" height="7" fill="#fff" opacity=".9" />
      {Array.from({ length: 17 }, (_, i) => <rect key={i} x={i * 100} y="300" width="4" height="120" fill="#fff" opacity=".65" />)}
    </svg>
  )
}
