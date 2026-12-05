import { LITE } from './perf'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { fetchContent, FALLBACK } from './api'
import { heartBurst, heartbeat } from './components/confetti'
import Sky from './components/Sky'
import FloatingHearts from './components/FloatingHearts'
import CursorTrail from './components/CursorTrail'
import Intro from './components/Intro'
import Story from './components/Story'
import Loader from './components/Loader'
import Letter from './components/Letter'
import Surprise from './components/Surprise'
import HeartPortal from './components/HeartPortal'
import PhoneMagic, { enableMotion } from './components/PhoneMagic'

const STAGES = ['intro', 'story', 'loading', 'letter', 'surprise']

const pageVariants = LITE
  ? {
      initial: { opacity: 0, scale: 1.03 },
      animate: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: [0.2, 0.8, 0.2, 1] } },
      exit: { opacity: 0, scale: 0.97, transition: { duration: 0.5 } },
    }
  : {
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
  const [opened, setOpened] = useState(false)
  const audioRef = useRef(null)
  const playing = useRef(false)
  useMagnetic()

  useEffect(() => {
    fetchContent().then(setContent)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.stage = stage
    window.scrollTo({ top: 0 })
    if (opened) heartbeat(1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  // Hidden background song: gentle fade-in, loops, pauses while the app is in the background.
  const startMusic = () => {
    const a = audioRef.current
    if (!a || playing.current) return
    a.volume = 0
    a.play()
      .then(() => {
        playing.current = true
        // phone lock-screen / notification shows this instead of the song's name
        try {
          if ('mediaSession' in navigator && window.MediaMetadata) {
            navigator.mediaSession.metadata = new window.MediaMetadata({ title: `For ${content.herName} 💗`, artist: content.fromName || '' })
          }
        } catch { /* optional */ }
        const t0 = performance.now()
        const fade = (t) => {
          const v = Math.min(1, (t - t0) / 3500) * 0.6
          a.volume = v
          if (v < 0.6) requestAnimationFrame(fade)
        }
        requestAnimationFrame(fade)
      })
      .catch(() => {})
  }
  useEffect(() => {
    const onVis = () => {
      const a = audioRef.current
      if (!a || !playing.current) return
      if (document.hidden) a.pause()
      else a.play().catch(() => {})
    }
    document.addEventListener('visibilitychange', onVis)
    // any first interaction also starts the song (e.g. when opened via ?stage=…)
    const first = () => startMusic()
    window.addEventListener('pointerdown', first, { once: true })
    return () => {
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('pointerdown', first)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const open = () => {
    startMusic()
    enableMotion()
    heartbeat(2)
    setOpened(true)
    heartBurst({ particleCount: 140, spread: 360, startVelocity: 30, origin: { x: 0.5, y: 0.5 } })
  }

  const go = (s) => () => setStage(s)

  return (
    <>
      <Sky stage={stage} />
      <FloatingHearts />
      <div className="grain" aria-hidden />
      <CursorTrail />
      <PhoneMagic />

      {content.music && <audio ref={audioRef} src={content.music} loop preload="auto" playsInline />}

      <AnimatePresence>
        {!opened && (
          <motion.button
            className="gate"
            onClick={open}
            exit={{ opacity: 0, scale: 1.08, filter: 'blur(12px)' }}
            transition={{ duration: 1 }}
            aria-label="Tap to begin"
          >
            <div className="gate-aurora" />
            <motion.span className="gate-eyebrow" initial={{ opacity: 0, letterSpacing: '1em' }} animate={{ opacity: 1, letterSpacing: '0.45em' }} transition={{ duration: 1.8 }}>
              ✦ for {content.herName} ✦
            </motion.span>
            <motion.div className="gate-orb" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 1.6, ease: [0.2, 0.8, 0.2, 1] }}>
              <svg className="gate-ring" viewBox="0 0 200 200" aria-hidden>
                <defs>
                  <path id="gateRingPath" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0" />
                </defs>
                <circle cx="100" cy="100" r="94" className="gate-ring-line" />
                <circle cx="100" cy="100" r="74" className="gate-ring-line dashed" />
                <text className="gate-ring-text">
                  <textPath href="#gateRingPath">{`made with love by ${content.hisName || 'Saki'} ✦ only for ${content.herName} ✦ forever & always ✦ `}</textPath>
                </text>
              </svg>
              <span className="gate-orbit"><em>💗</em><em>✨</em><em>💕</em></span>
              <span className="gate-heart">
                <i /><i />
                <b>❤</b>
              </span>
            </motion.div>
            <motion.span className="gate-hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2 }}>
              tap anywhere to begin
            </motion.span>
            <motion.span className="gate-sound" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>
              🎧 sound on, please
            </motion.span>
          </motion.button>
        )}
      </AnimatePresence>

      {opened && <AnimatePresence mode="wait">
        <motion.main key={stage} className={`page page-${stage}`} variants={pageVariants} initial="initial" animate="animate" exit="exit">
          {stage === 'intro' && <Intro content={content} onNext={go('story')} onFirstTouch={startMusic} />}
          {stage === 'story' && <Story content={content} onDone={go('loading')} />}
          {stage === 'loading' && <Loader lines={content.loading} onDone={go('letter')} />}
          {stage === 'letter' && <Letter content={content} onNext={go('surprise')} />}
          {stage === 'surprise' && <Surprise content={content} onReplay={go('intro')} />}
        </motion.main>
      </AnimatePresence>}

      <HeartPortal trigger={stage} />
    </>
  )
}
