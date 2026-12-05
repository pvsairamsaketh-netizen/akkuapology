import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Bear from './Bear'

// anger level and Bubu's mood for each loading line
const ANGER = [100, 97, 41, 12, 0]
const MOODS = ['angry', 'angry', 'sad', 'normal', 'love']

function polar(cx, cy, r, deg) {
  const a = ((deg - 180) * Math.PI) / 180
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)]
}

/** A live mood meter: the needle drops from 100% anger to 0% while Bubu's face melts into a smile. */
export default function Loader({ lines, onDone }) {
  const [i, setI] = useState(0)
  const per = 1500

  useEffect(() => {
    if (i >= lines.length - 1) {
      const t = setTimeout(onDone, 1600)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setI(i + 1), per)
    return () => clearTimeout(t)
  }, [i, lines.length, onDone])

  const anger = ANGER[Math.min(i, ANGER.length - 1)]
  const mood = MOODS[Math.min(i, MOODS.length - 1)]
  const deg = (anger / 100) * 180 // 180 = full anger (right), 0 = calm (left)
  const ticks = Array.from({ length: 19 }, (_, k) => k * 10)
  const arc = (r) => {
    const [x1, y1] = polar(100, 100, r, 0)
    const [x2, y2] = polar(100, 100, r, 180)
    return `M${x1} ${y1} A${r} ${r} 0 0 1 ${x2} ${y2}`
  }

  return (
    <section className="stage loader mood-loader">
      <div className="gauge">
        <svg viewBox="0 0 200 118" className="gauge-svg">
          <defs>
            <linearGradient id="gaugeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7fffd4" />
              <stop offset="40%" stopColor="#ffb3c7" />
              <stop offset="75%" stopColor="#ff4f86" />
              <stop offset="100%" stopColor="#ff2d2d" />
            </linearGradient>
          </defs>
          <path d={arc(84)} className="gauge-track" />
          <path d={arc(84)} className="gauge-fill" stroke="url(#gaugeGrad)" />
          {ticks.map((t) => {
            const [x1, y1] = polar(100, 100, 70, t)
            const [x2, y2] = polar(100, 100, t % 30 === 0 ? 62 : 66, t)
            return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} className="gauge-tick" />
          })}
          <text x="22" y="114" className="gauge-label">calm 🥰</text>
          <text x="178" y="114" textAnchor="end" className="gauge-label">angry 😤</text>
          <motion.g
            style={{ originX: '100px', originY: '100px' }}
            initial={{ rotate: 180 }}
            animate={{ rotate: deg }}
            transition={{ type: 'spring', stiffness: 40, damping: 9 }}
          >
            <line x1="100" y1="100" x2="30" y2="100" className="gauge-needle" />
          </motion.g>
          <circle cx="100" cy="100" r="7" className="gauge-hub" />
        </svg>
        <motion.div key={mood} className="gauge-bubu" initial={{ scale: 0.8, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 12 }}>
          <Bear kind="bubu" mood={mood} />
        </motion.div>
      </div>

      <div className="gauge-readout">
        <span>anger level</span>
        <motion.b key={anger} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{anger}%</motion.b>
      </div>

      <AnimatePresence mode="wait">
        <motion.p
          key={i}
          className="loader-line"
          initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
        >
          {lines[i]}
        </motion.p>
      </AnimatePresence>
    </section>
  )
}
