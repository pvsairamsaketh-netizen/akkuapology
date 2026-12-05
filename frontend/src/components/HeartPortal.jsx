import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const HEART = 'M50 88 C10 60 0 38 8 22 C16 6 38 4 50 22 C62 4 84 6 92 22 C100 38 90 60 50 88 Z'

/** Every time the chapter changes, a glowing rose heart blooms over the screen and opens onto the next one. */
export default function HeartPortal({ trigger }) {
  const first = useRef(true)
  const [n, setN] = useState(0)

  useEffect(() => {
    if (first.current) { first.current = false; return }
    setN((x) => x + 1)
  }, [trigger])

  return (
    <AnimatePresence>
      {n > 0 && (
        <motion.div
          key={n}
          className="heart-portal"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onAnimationComplete={() => setTimeout(() => setN(0), 1500)}
          aria-hidden
        >
          <motion.svg
            viewBox="0 0 100 92"
            className="hp-heart"
            initial={{ scale: 0, rotate: -20, opacity: 1 }}
            animate={{ scale: [0, 1.4, 34], rotate: [-20, 0, 0], opacity: [1, 1, 0] }}
            transition={{ duration: 1.7, times: [0, 0.35, 1], ease: [0.6, 0, 0.3, 1] }}
          >
            <defs>
              <radialGradient id="hpFill" cx="50%" cy="40%" r="70%">
                <stop offset="0%" stopColor="#fff0f6" />
                <stop offset="35%" stopColor="#ff8fb1" />
                <stop offset="75%" stopColor="#d6336c" />
                <stop offset="100%" stopColor="#5a1040" />
              </radialGradient>
            </defs>
            <path d={HEART} fill="url(#hpFill)" />
          </motion.svg>
          <motion.svg
            viewBox="0 0 100 92"
            className="hp-ring"
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: [0.2, 3, 9], opacity: [0, 0.9, 0] }}
            transition={{ duration: 1.3, delay: 0.25, ease: 'easeOut' }}
          >
            <path d={HEART} fill="none" stroke="#ffd27a" strokeWidth="1.2" />
          </motion.svg>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
