import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Envelope from './Envelope'
import { sendResponse } from '../api'
import { heartBurst, heartRain, heartbeat } from './confetti'
import Fireworks from './Fireworks'

function Petals({ n = 16 }) {
  const petals = useMemo(
    () => Array.from({ length: n }, (_, i) => ({ id: i, left: Math.random() * 100, d: 9 + Math.random() * 8, delay: -Math.random() * 15, s: 14 + Math.random() * 14 })),
    [n]
  )
  return (
    <div className="petals" aria-hidden>
      {petals.map((p) => (
        <span key={p.id} style={{ left: `${p.left}%`, animationDuration: `${p.d}s`, animationDelay: `${p.delay}s`, fontSize: p.s }}>🌸</span>
      ))}
    </div>
  )
}

export default function Letter({ content, onNext }) {
  const L = content.letter
  const F = content.forgive
  const [phase, setPhase] = useState('closed') // closed | opening | reading | forgiven
  const [count, setCount] = useState(0)
  const [noCount, setNoCount] = useState(0)
  const [noPos, setNoPos] = useState(null)
  const [unfolded, setUnfolded] = useState(false)
  const paperRef = useRef(null)

  const segments = useMemo(
    () => [
      { cls: 'l-greeting', text: L.greeting },
      ...L.paragraphs.map((p) => ({ cls: 'l-p', text: p })),
      { cls: 'l-closing', text: L.closing },
      { cls: 'l-sign', text: L.signature },
    ],
    [L]
  )
  const total = segments.reduce((a, s) => a + s.text.length, 0)
  const done = count >= total

  useEffect(() => {
    if (phase !== 'reading' || !unfolded || done) return
    // figure out the char just typed to add natural pauses at punctuation
    let idx = count
    let ch = ''
    for (const s of segments) {
      if (idx < s.text.length) { ch = s.text[idx - 1] || ''; break }
      if (idx === s.text.length) { ch = '\n'; break }
      idx -= s.text.length
    }
    const delay = ch === '\n' ? 420 : '.!?'.includes(ch) ? 260 : ',—'.includes(ch) ? 130 : 24
    const t = setTimeout(() => setCount((c) => c + 1), delay)
    return () => clearTimeout(t)
  }, [phase, unfolded, count, done, segments])

  useEffect(() => {
    const el = paperRef.current
    if (el && phase === 'reading') el.scrollTop = el.scrollHeight
  }, [count, phase])

  const open = (e) => {
    if (phase !== 'closed') return
    setPhase('opening')
    navigator.vibrate?.(30)
    heartBurst({ particleCount: 40, spread: 70, startVelocity: 25, scalar: 0.9, origin: { x: (e?.clientX ?? window.innerWidth / 2) / window.innerWidth, y: (e?.clientY ?? window.innerHeight / 2) / window.innerHeight } })
    setTimeout(() => setPhase('reading'), 1600)
    setTimeout(() => setUnfolded(true), 1600 + 1900)
  }

  const dodge = () => {
    setNoCount((c) => c + 1)
    const w = window.innerWidth
    const h = window.innerHeight
    setNoPos({ x: 16 + Math.random() * Math.max(10, w - 200), y: 70 + Math.random() * Math.max(10, h - 160) })
  }

  const forgive = () => {
    sendResponse('forgiven', { noAttempts: noCount })
    setNoPos(null)
    setPhase('forgiven')
    heartBurst()
    heartRain(2200)
    heartbeat(3)
  }

  let offset = 0
  const yesScale = Math.min(1 + noCount * 0.14, 1.9)

  return (
    <section className="stage letter-stage">
      <Petals />

      <AnimatePresence mode="wait">
        {(phase === 'closed' || phase === 'opening') && (
          <motion.div key="env" className="letter-env" exit={{ opacity: 0, scale: 1.4, filter: 'blur(10px)' }} transition={{ duration: 0.5 }}>
            <h2 className="script glow">{L.envelopeTitle || 'This one is real. I promise. 💌'}</h2>
            <div className={phase === 'closed' ? 'float' : ''}>
              <Envelope open={phase === 'opening'} onClick={open} sealBreak>
                <div className="peek-text">My dearest Akku…</div>
              </Envelope>
            </div>
            {phase === 'closed' && <p className="hint pulse-text">tap to open</p>}
          </motion.div>
        )}

        {(phase === 'reading' || phase === 'forgiven') && (
          <motion.div
            key="paper"
            className="paper-wrap"
            initial={{ y: 120, rotateX: 25, scale: 0.85, opacity: 0 }}
            animate={{ y: 0, rotateX: 0, scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 90, damping: 16 }}
          >
            {!unfolded && (
              <div className="fold-cover" aria-hidden>
                <motion.div className="fold top" initial={{ rotateX: -178 }} animate={{ rotateX: 0 }} transition={{ delay: 0.5, duration: 1, ease: [0.5, 0, 0.2, 1] }} />
                <div className="fold mid"><span className="fold-seal">❤</span></div>
                <motion.div className="fold bot" initial={{ rotateX: 178 }} animate={{ rotateX: 0 }} transition={{ delay: 1.1, duration: 1, ease: [0.5, 0, 0.2, 1] }} />
              </div>
            )}
            <div className={`paper ${unfolded ? 'unfolded' : 'folded'}`} ref={paperRef} onClick={() => unfolded && !done && setCount(total)}>
              <span className="paper-flower tl">🌹</span>
              <span className="paper-flower br">🌷</span>
              <div className="paper-inner">
                {segments.map((s, i) => {
                  const start = offset
                  offset += s.text.length
                  const visible = Math.max(0, Math.min(s.text.length, count - start))
                  if (visible === 0 && count < start) return null
                  const typing = count >= start && count < start + s.text.length
                  return (
                    <p key={i} className={s.cls}>
                      {s.text.slice(0, visible)}
                      {typing && <span className="pen">✒️</span>}
                    </p>
                  )
                })}
                {!done && <p className="tap-skip">tap to read faster</p>}

                <AnimatePresence>
                  {done && phase === 'reading' && (
                    <motion.div className="forgive" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                      <p className="forgive-q">{F.question}</p>
                      <div className="forgive-btns">
                        <motion.button className="btn-love" animate={{ scale: yesScale }} onClick={forgive}>
                          {F.yes}
                        </motion.button>
                        {!noPos && (
                          <button className="btn-no" onPointerEnter={(e) => e.pointerType === 'mouse' && dodge()} onClick={dodge}>
                            {F.noTexts[0]}
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {phase === 'forgiven' && (
                  <motion.div className="forgiven" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }}>
                    <div className="big-emoji beat">🥹</div>
                    <p className="forgive-q">{F.thanks}</p>
                    <button className="btn-love big shine" onClick={onNext}>{F.surpriseButton}</button>
                  </motion.div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {phase === 'forgiven' && <Fireworks duration={5500} />}

      {noPos && phase === 'reading' &&
        createPortal(
          <button
            className="btn-no runaway"
            style={{ left: noPos.x, top: noPos.y }}
            onPointerEnter={(e) => e.pointerType === 'mouse' && dodge()}
            onClick={dodge}
          >
            {F.noTexts[Math.min(noCount, F.noTexts.length - 1)]}
          </button>,
          document.body
        )}
    </section>
  )
}
