import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Envelope from './Envelope'
import Typewriter from './Typewriter'
import Lanterns from './Lanterns'
import Tilt from './Tilt'
import ParticleText from './ParticleText'

export default function Intro({ content, onNext, onFirstTouch }) {
  const [phase, setPhase] = useState('stars') // stars -> name -> shaking -> shy
  const t = content.intro
  const nameH = Math.round(Math.min(230, Math.max(140, window.innerWidth * 0.42)))

  const tap = () => {
    if (phase !== 'name') return
    setPhase('shaking')
    setTimeout(() => setPhase('shy'), 1400)
  }

  return (
    <section className="stage intro" onPointerDownCapture={onFirstTouch}>
      <AnimatePresence mode="wait">
        {phase === 'stars' ? (
          <motion.div
            key="stars"
            className="lanterns-wrap"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.15, filter: 'blur(16px)' }}
            transition={{ duration: 1.2 }}
          >
            <Lanterns content={content} onDone={() => setPhase('name')} />
          </motion.div>
        ) : (
          <motion.div key="name" className="center-col intro-name" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}>
            <motion.p className="eyebrow" initial={{ opacity: 0, y: 10, letterSpacing: '0.8em' }} animate={{ opacity: 1, y: 0, letterSpacing: '0.35em' }} transition={{ delay: 0.2, duration: 1.4 }}>
              {t.eyebrow}
            </motion.p>
            <ParticleText text={content.herName} height={nameH} />
            <p className="intro-sub">
              <Typewriter text={t.subtitle} delay={1600} speed={42} />
            </p>
            <motion.div
              className="intro-env-wrap"
              initial={{ opacity: 0, y: 80, rotateX: 50 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: 2.4, duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <div className="env-pedestal">
                <span className="halo h1" /><span className="halo h2" /><span className="halo h3" />
                <div className={phase === 'name' ? 'float' : ''}>
                  <Tilt className="env-tilt" max={14}>
                    <Envelope shake={phase === 'shaking'} onClick={tap} label="Tap the letter">
                      <div className="peek-text">for my Bubu…</div>
                    </Envelope>
                  </Tilt>
                </div>
                <span className="pedestal-light" />
              </div>
              {phase === 'name' && <p className="hint pulse-text">{t.hint}</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {phase === 'shy' && (
          <motion.div className="shy-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div
              className="glass shy-card"
              initial={{ scale: 0.5, rotate: -8, y: 40 }}
              animate={{ scale: 1, rotate: 0, y: 0 }}
              transition={{ type: 'spring', stiffness: 220, damping: 14 }}
            >
              <div className="big-emoji wiggle">🙈</div>
              <h3>{t.shyTitle}</h3>
              <p>{t.shyText}</p>
              <button className="btn-love" onClick={onNext}>{t.shyButton}</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
