import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { fetchContent, FALLBACK } from './api'
import Sky from './components/Sky'
import FloatingHearts from './components/FloatingHearts'
import CursorTrail from './components/CursorTrail'
import Intro from './components/Intro'
import Story from './components/Story'
import Loader from './components/Loader'
import Letter from './components/Letter'
import Surprise from './components/Surprise'

const STAGES = ['intro', 'story', 'loading', 'letter', 'surprise']

const pageVariants = {
  initial: { opacity: 0, scale: 1.04, filter: 'blur(14px)' },
  animate: { opacity: 1, scale: 1, filter: 'blur(0px)', transition: { duration: 0.9, ease: [0.2, 0.8, 0.2, 1] } },
  exit: { opacity: 0, scale: 0.96, filter: 'blur(14px)', transition: { duration: 0.55 } },
}

/** Buttons gently pull toward the cursor (desktop only). Uses CSS `translate` so it never fights transforms. */
function useMagnetic() {
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    let raf = 0
    const onMove = (e) => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        document.querySelectorAll('.btn-love, .magnetic').forEach((el) => {
          const r = el.getBoundingClientRect()
          const dx = e.clientX - (r.left + r.width / 2)
          const dy = e.clientY - (r.top + r.height / 2)
          const reach = Math.max(r.width, r.height) * 0.9
          el.style.translate = Math.hypot(dx, dy) < reach ? `${dx * 0.25}px ${dy * 0.3}px` : ''
        })
      })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])
}

export default function App() {
  const [content, setContent] = useState(FALLBACK)
  const [stage, setStage] = useState(() => {
    const s = new URLSearchParams(window.location.search).get('stage')
    return STAGES.includes(s) ? s : 'intro'
  })
  const [musicOn, setMusicOn] = useState(false)
  const audioRef = useRef(null)
  useMagnetic()

  useEffect(() => {
    fetchContent().then(setContent)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.stage = stage
    window.scrollTo({ top: 0 })
  }, [stage])

  const startMusic = () => {
    const a = audioRef.current
    if (!a || musicOn) return
    a.volume = 0.5
    a.play().then(() => setMusicOn(true)).catch(() => {})
  }
  const toggleMusic = () => {
    const a = audioRef.current
    if (!a) return
    if (musicOn) { a.pause(); setMusicOn(false) } else startMusic()
  }

  const go = (s) => () => setStage(s)

  return (
    <>
      <Sky stage={stage} />
      <FloatingHearts />
      <div className="grain" aria-hidden />
      <CursorTrail />

      {content.music && (
        <>
          <audio ref={audioRef} src={content.music} loop preload="auto" />
          <button className={`music-btn ${musicOn ? 'on' : ''}`} onClick={toggleMusic} aria-label="Toggle music">
            {musicOn ? '♫' : '♪'}
          </button>
        </>
      )}

      <AnimatePresence mode="wait">
        <motion.main key={stage} className={`page page-${stage}`} variants={pageVariants} initial="initial" animate="animate" exit="exit">
          {stage === 'intro' && <Intro content={content} onNext={go('story')} onFirstTouch={startMusic} />}
          {stage === 'story' && <Story content={content} onDone={go('loading')} />}
          {stage === 'loading' && <Loader lines={content.loading} onDone={go('letter')} />}
          {stage === 'letter' && <Letter content={content} onNext={go('surprise')} />}
          {stage === 'surprise' && <Surprise content={content} onReplay={go('intro')} />}
        </motion.main>
      </AnimatePresence>
    </>
  )
}
