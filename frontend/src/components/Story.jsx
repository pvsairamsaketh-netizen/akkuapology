import { LITE } from '../perf'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Scene from './Scenes'

const MOODS = ['angry', 'flowers', 'dance', 'ears', 'console', 'hug']

function Narration({ text, onDone }) {
  const words = useMemo(() => text.split(' '), [text])
  useEffect(() => {
    const t = setTimeout(onDone, words.length * 85 + 700)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  return (
    <p className="narration">
      {words.map((w, i) => (
        <span key={i} style={{ animationDelay: `${i * 85}ms` }}>{w}&nbsp;</span>
      ))}
    </p>
  )
}

function Bokeh() {
  const dots = useMemo(
    () =>
      Array.from({ length: LITE ? 7 : 16 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        top: Math.random() * 100,
        size: 30 + Math.random() * 110,
        depth: 0.3 + Math.random() * 1.4,
        hue: ['#ff4f86', '#ff8fb1', '#e0a3ff', '#ffd27a'][i % 4],
        dur: 8 + Math.random() * 10,
      })),
    []
  )
  return (
    <div className="bokeh" aria-hidden>
      {dots.map((d) => (
        <span
          key={d.id}
          style={{ left: `${d.left}%`, top: `${d.top}%`, width: d.size * 1.6, height: d.size * 1.6, background: `radial-gradient(closest-side, ${d.hue}, transparent)`, '--d': d.depth, animationDuration: `${d.dur}s` }}
        />
      ))}
    </div>
  )
}

/** A cinematic storybook: "The Story of Bubu & Dudu", told in chapters. */
export default function Story({ content, onDone }) {
  const chapters = content.story
  const [i, setI] = useState(0)
  const [titleCard, setTitleCard] = useState(true)
  const [narrDone, setNarrDone] = useState(false)
  const [solved, setSolved] = useState(!chapters[0].interactive)
  const rootRef = useRef(null)
  const ch = chapters[i]
  const isLast = i === chapters.length - 1

  useEffect(() => {
    setTitleCard(true)
    setNarrDone(false)
    setSolved(!chapters[i].interactive)
    const t = setTimeout(() => setTitleCard(false), 2100)
    return () => clearTimeout(t)
  }, [i, chapters])

  const next = useCallback(() => {
    if (titleCard) return setTitleCard(false)
    if (isLast) onDone()
    else setI((x) => x + 1)
  }, [titleCard, isLast, onDone])
  const prev = () => i > 0 && setI(i - 1)

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'Enter') next()
      if (e.key === 'ArrowLeft') setI((x) => Math.max(0, x - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next])

  const parallax = (e) => {
    const el = rootRef.current
    if (!el) return
    el.style.setProperty('--px', ((e.clientX / window.innerWidth - 0.5) * 2).toFixed(3))
    el.style.setProperty('--py', ((e.clientY / window.innerHeight - 0.5) * 2).toFixed(3))
  }

  const ready = narrDone && solved

  return (
    <section className="story" ref={rootRef} onPointerMove={parallax}>
      {MOODS.map((m) => (
        <div key={m} className={`story-bg sbg-${m} ${ch.scene === m ? 'show' : ''}`} />
      ))}
      <Bokeh />
      <div className="vignette" />

      <div className="letterbox top">
        <span className="story-head">{content.storyTitle}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          className="chapter"
          initial={{ clipPath: 'circle(0% at 50% 50%)' }}
          animate={{ clipPath: 'circle(150% at 50% 50%)' }}
          exit={{ opacity: 0, scale: 0.92, filter: 'blur(12px)' }}
          transition={{ duration: 1.1, ease: [0.7, 0, 0.2, 1] }}
        >
          <AnimatePresence>
            {titleCard && (
              <motion.div
                className="title-card"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 1.15, filter: 'blur(10px)' }}
                transition={{ duration: 0.7 }}
                onClick={() => setTitleCard(false)}
              >
                <motion.span className="numeral" initial={{ letterSpacing: '1.2em', opacity: 0 }} animate={{ letterSpacing: '0.5em', opacity: 1 }} transition={{ duration: 1.4 }}>
                  CHAPTER {ch.numeral}
                </motion.span>
                <motion.h2 initial={{ y: 30, opacity: 0, filter: 'blur(10px)' }} animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }} transition={{ delay: 0.35, duration: 0.9 }}>
                  {ch.title}
                </motion.h2>
                <motion.i className="tc-line" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.6, duration: 1 }} />
              </motion.div>
            )}
          </AnimatePresence>

          {!titleCard && (
            <>
              <motion.div className="scene-frame" initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.2, 0.8, 0.2, 1] }}>
                <div className="spotlight" />
                <Scene name={ch.scene} onSolved={() => setSolved(true)} />
              </motion.div>
              <Narration text={ch.narration} onDone={() => setNarrDone(true)} />
              <div className="story-hint-slot">
                {ch.hint && !(ch.interactive && solved) && <p className="story-hint">{ch.hint}</p>}
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      <div className="letterbox bottom">
        <nav className="story-nav">
          <button className="nav-round" onClick={prev} disabled={i === 0} aria-label="Previous chapter">‹</button>
          <div className="story-progress">
            {chapters.map((_, k) => (
              <span key={k} className={k < i ? 'done' : k === i ? 'cur' : ''}>♥</span>
            ))}
          </div>
          <button className={`btn-love story-next ${ready ? 'ready shine' : 'waiting'}`} onClick={next}>
            {isLast ? content.storyEnd.button : 'Continue ›'}
          </button>
        </nav>
      </div>
    </section>
  )
}
