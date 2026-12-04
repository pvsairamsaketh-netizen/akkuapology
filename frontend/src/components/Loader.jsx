import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

export default function Loader({ lines, onDone }) {
  const [i, setI] = useState(0)
  const per = 1250

  useEffect(() => {
    if (i >= lines.length - 1) {
      const t = setTimeout(onDone, 1300)
      return () => clearTimeout(t)
    }
    const t = setTimeout(() => setI(i + 1), per)
    return () => clearTimeout(t)
  }, [i, lines.length, onDone])

  const pct = Math.round(((i + 1) / lines.length) * 100)

  return (
    <section className="stage loader">
      <div className="loader-heart">
        <svg viewBox="0 0 100 92">
          <defs>
            <clipPath id="heartClip">
              <path d="M50 88 C10 60 0 38 8 22 C16 6 38 4 50 22 C62 4 84 6 92 22 C100 38 90 60 50 88 Z" />
            </clipPath>
          </defs>
          <path className="heart-outline" d="M50 88 C10 60 0 38 8 22 C16 6 38 4 50 22 C62 4 84 6 92 22 C100 38 90 60 50 88 Z" />
          <g clipPath="url(#heartClip)">
            <rect className="heart-liquid" x="0" y={92 - (pct / 100) * 92} width="100" height="92" />
          </g>
        </svg>
        <b>{pct}%</b>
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
      <button className="skip-btn" onClick={onDone}>skip ›</button>
    </section>
  )
}
