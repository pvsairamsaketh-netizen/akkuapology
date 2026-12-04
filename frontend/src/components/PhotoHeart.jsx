import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { heartPoint } from './hooks'

/** Photos burst out and arrange themselves along a glowing heart. */
export default function PhotoHeart({ photos, onOpen, text }) {
  const n = photos.length
  const cardW = Math.max(13, Math.min(25, 150 / n))
  const layout = useMemo(
    () =>
      photos.map((_, i) => {
        const [x, y] = heartPoint(((i + 0.5) / n) * Math.PI * 2, 2.55, 50, 47)
        return { x, y, rot: ((i * 53) % 18) - 9 }
      }),
    [photos, n]
  )
  const outline = useMemo(
    () =>
      Array.from({ length: 120 }, (_, i) => heartPoint((i / 120) * Math.PI * 2, 2.55, 50, 47))
        .map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)} ${p[1].toFixed(2)}`)
        .join(' ') + ' Z',
    []
  )

  return (
    <div className="photo-heart">
      <svg viewBox="0 0 100 100" className="ph-outline" aria-hidden>
        <defs>
          <linearGradient id="phStroke" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffd1e0" />
            <stop offset="50%" stopColor="#ff4f86" />
            <stop offset="100%" stopColor="#e0a3ff" />
          </linearGradient>
        </defs>
        <motion.path d={outline} fill="none" stroke="url(#phStroke)" strokeWidth="0.7" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2, ease: 'easeInOut', delay: 0.3 }} />
      </svg>
      <div className="ph-center">
        <span className="beat">💗</span>
        <p>{text}</p>
      </div>
      {photos.map((p, i) => (
        <motion.button
          key={p.url}
          className="ph-card"
          style={{ width: `${cardW}%`, zIndex: 2 + i }}
          initial={{ left: '50%', top: '50%', scale: 0, rotate: layout[i].rot * 6, opacity: 0 }}
          animate={{ left: `${layout[i].x}%`, top: `${layout[i].y}%`, scale: 1, rotate: layout[i].rot, opacity: 1 }}
          whileHover={{ scale: 1.22, rotate: 0, zIndex: 50 }}
          whileTap={{ scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 70, damping: 11, delay: 0.4 + i * 0.16 }}
          onClick={() => onOpen(i)}
        >
          <img src={p.url} alt={p.caption} draggable={false} />
        </motion.button>
      ))}
    </div>
  )
}
