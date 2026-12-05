import { useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { heartBurst } from './confetti'

const HEART = 'M0 4 C-7 -1 -5 -7 0 -3 C5 -7 7 -1 0 4 Z'
const COLORS = ['#ff4f86', '#ff8fb1', '#ffd1e0', '#ff6f9e', '#e0a3ff', '#ffb3c7']

/** A glowing glass jar of folded paper hearts; every tap pulls out one reason. */
export default function ReasonJar({ jar }) {
  const reasons = jar.reasons
  const [opened, setOpened] = useState(0)
  const [card, setCard] = useState(null)
  const [wiggle, setWiggle] = useState(0)
  const jarRef = useRef(null)
  const hearts = useMemo(
    () =>
      reasons.map((_, i) => ({
        x: 62 + ((i * 37) % 76),
        y: 120 + ((i * 53) % 110),
        r: (i * 47) % 60 - 30,
        s: 1.6 + ((i * 13) % 10) / 10,
        c: COLORS[i % COLORS.length],
        d: (i % 5) * 0.4,
      })),
    [reasons]
  )
  const left = reasons.length - opened
  const finished = left === 0

  const pull = () => {
    if (finished) return
    setWiggle((w) => w + 1)
    setCard(opened)
    setOpened((o) => o + 1)
    navigator.vibrate?.(15)
    const r = jarRef.current?.getBoundingClientRect()
    if (r) heartBurst({ particleCount: 40, spread: 70, startVelocity: 28, scalar: 0.9, origin: { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height * 0.2) / window.innerHeight } })
  }

  return (
    <div className="jar-section">
      <motion.h3 className="section-title" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        {jar.title}
      </motion.h3>

      <div className="jar-stage">
        <AnimatePresence mode="wait">
          {card !== null && (
            <motion.div
              key={card}
              className="reason-card"
              initial={{ opacity: 0, scale: 0.2, y: 160, rotate: -25 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotate: -2 }}
              exit={{ opacity: 0, scale: 0.6, y: -40, rotate: 8 }}
              transition={{ type: 'spring', stiffness: 160, damping: 15 }}
            >
              <span className="rc-num">reason {card + 1} of {reasons.length}</span>
              <p>{reasons[card]}</p>
              <span className="rc-seal">❤</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button
          ref={jarRef}
          key={wiggle}
          className={`jar ${finished ? 'empty' : ''}`}
          onClick={pull}
          aria-label="Pull a reason from the jar"
          animate={wiggle ? { rotate: [0, -7, 6, -4, 2, 0] } : {}}
          transition={{ duration: 0.6 }}
        >
          <div className="jar-glow" />
          <svg viewBox="0 0 200 270" className="jar-svg">
            <defs>
              <linearGradient id="jarGlass" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="rgba(255,255,255,0.18)" />
                <stop offset="45%" stopColor="rgba(255,255,255,0.05)" />
                <stop offset="100%" stopColor="rgba(255,255,255,0.14)" />
              </linearGradient>
              <linearGradient id="jarLid" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffe7a8" />
                <stop offset="100%" stopColor="#c8892e" />
              </linearGradient>
              <clipPath id="jarBody">
                <path d="M52 70 Q38 80 38 105 L38 232 Q38 258 66 258 L134 258 Q162 258 162 232 L162 105 Q162 80 148 70 Z" />
              </clipPath>
            </defs>
            <g clipPath="url(#jarBody)">
              <rect x="0" y="0" width="200" height="270" fill="rgba(255,120,170,0.08)" />
              {hearts.map((h, i) =>
                i < left ? (
                  <g key={i} transform={`translate(${h.x} ${h.y}) rotate(${h.r}) scale(${h.s * 2.2})`}>
                    <path d={HEART} fill={h.c} className="jar-heart" style={{ animationDelay: `${h.d}s` }} />
                  </g>
                ) : null
              )}
            </g>
            <path d="M52 70 Q38 80 38 105 L38 232 Q38 258 66 258 L134 258 Q162 258 162 232 L162 105 Q162 80 148 70 Z" fill="url(#jarGlass)" stroke="rgba(255,255,255,0.55)" strokeWidth="2.5" />
            <path d="M50 110 Q48 170 52 225" stroke="rgba(255,255,255,0.45)" strokeWidth="5" strokeLinecap="round" fill="none" />
            <rect x="56" y="56" width="88" height="16" rx="5" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
            <rect x="50" y="28" width="100" height="30" rx="7" fill="url(#jarLid)" stroke="#8a5a1c" strokeWidth="2" />
            <path d="M58 36 L142 36" stroke="rgba(255,255,255,0.5)" strokeWidth="2" />
            <path d="M150 50 Q172 60 168 92" stroke="#ff6f9e" strokeWidth="2.5" fill="none" />
            <g transform="translate(150 92) rotate(12)">
              <rect x="-6" y="0" width="64" height="30" rx="4" fill="#fff6e8" stroke="#e8c79a" />
              <circle cx="0" cy="15" r="3" fill="#e8c79a" />
              <text x="28" y="13" textAnchor="middle" className="jar-tag">{jar.tag.split(' ').slice(0, 2).join(' ')}</text>
              <text x="28" y="25" textAnchor="middle" className="jar-tag">{jar.tag.split(' ').slice(2).join(' ')}</text>
            </g>
          </svg>
        </motion.button>
      </div>

      <AnimatePresence mode="wait">
        {finished ? (
          <motion.p key="done" className="jar-done" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>{jar.done}</motion.p>
        ) : card === null ? (
          <motion.p key="hint" className="hint pulse-text" exit={{ opacity: 0 }}>{jar.hint}</motion.p>
        ) : (
          <motion.button key="again" className="btn-love" onClick={pull} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {jar.another} <small className="jar-left">· {left} left</small>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}
