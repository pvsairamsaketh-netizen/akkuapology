import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Bear from './Bear'
import { heartbeat } from './confetti'

// scene timeline (ms)
const T_TITLE = 6200
const T_TWIST = 8800
const T_CREDITS = 11500

/** The cinematic last scene: Bubu & Dudu on the moon, "The End… or just the beginning", rolling credits. */
export default function MovieEnding({ movie, onClose }) {
  const [step, setStep] = useState(0) // 0 moon, 1 the end, 2 twist, 3 credits
  const creditsDur = Math.max(18, movie.credits.length * 2.2)

  useEffect(() => {
    const t = [
      setTimeout(() => setStep(1), T_TITLE),
      setTimeout(() => { setStep(2); heartbeat(2) }, T_TWIST),
      setTimeout(() => setStep(3), T_CREDITS),
    ]
    return () => t.forEach(clearTimeout)
  }, [])

  return createPortal(
    <motion.div className="movie" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>
      <div className="movie-bar top" />
      <div className="movie-bar bottom" />

      <motion.div
        className="movie-scene"
        initial={{ scale: 1.6, y: '8%' }}
        animate={{ scale: step >= 3 ? 0.55 : 1, y: step >= 3 ? '-30%' : '0%', opacity: step >= 3 ? 0.35 : 1 }}
        transition={{ duration: step >= 3 ? 4 : 7, ease: [0.3, 0, 0.2, 1] }}
      >
        <div className="movie-stars" />
        <div className="movie-moon">
          <div className="moon-crescent" />
          <div className="moon-bears">
            <div className="mb-bubu"><Bear kind="bubu" mood="love" arms="hug" /></div>
            <div className="mb-dudu"><Bear kind="dudu" mood="love" arms="hug" /></div>
          </div>
          <div className="moon-hearts"><span>💗</span><span>💕</span><span>💖</span></div>
        </div>
        <div className="movie-shooting" />
      </motion.div>

      <div className="movie-titles">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.h2 key="end" className="movie-end" initial={{ opacity: 0, letterSpacing: '0.6em', filter: 'blur(10px)' }} animate={{ opacity: 1, letterSpacing: '0.18em', filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(10px)' }} transition={{ duration: 1.6 }}>
              {movie.theEnd}
            </motion.h2>
          )}
          {step === 2 && (
            <motion.h2 key="twist" className="movie-twist" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}>
              {movie.twist}
            </motion.h2>
          )}
        </AnimatePresence>
      </div>

      {step >= 3 && (
        <div className="credits">
          <div className="credits-roll" style={{ animationDuration: `${creditsDur}s` }}>
            <p className="credits-title">{movie.title}</p>
            {movie.credits.map(([role, name], i) => (
              <div key={i} className={`credit ${role ? '' : 'solo'}`}>
                {role && <span className="credit-role">{role}</span>}
                <span className="credit-name">{name}</span>
              </div>
            ))}
            <p className="credits-final">{movie.final}</p>
          </div>
        </div>
      )}

      <button className="movie-close" onClick={onClose} aria-label="Close">✕</button>
    </motion.div>,
    document.body
  )
}
