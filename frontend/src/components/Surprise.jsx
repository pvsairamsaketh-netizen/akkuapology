import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Carousel3D from './Carousel3D'
import PhotoHeart from './PhotoHeart'
import ParticleText from './ParticleText'
import Fireworks from './Fireworks'
import Tilt from './Tilt'
import ReasonJar from './ReasonJar'
import WishSky from './WishSky'
import MovieEnding from './MovieEnding'
import { HugScene } from './Scenes'
import SkyPortrait from './SkyPortrait'
import { heartBurst, heartRain, heartbeat } from './confetti'
import { useHold } from './hooks'
import { sendResponse } from '../api'

function GiftBox({ texts, onOpen }) {
  const [taps, setTaps] = useState(0)
  const [opening, setOpening] = useState(false)
  const tap = () => {
    if (opening) return
    const t = taps + 1
    setTaps(t)
    navigator.vibrate?.(20 * t)
    if (t >= texts.length) {
      setOpening(true)
      heartBurst({ particleCount: 200, spread: 160, startVelocity: 55, origin: { y: 0.55 } })
      setTimeout(onOpen, 1200)
    }
  }
  return (
    <div className="gift-zone">
      <div className={`rays ${opening ? 'burst' : ''}`} />
      <div className={`gift shake-${Math.min(taps, 3)} ${opening ? 'opening' : ''}`} onClick={tap} role="button" tabIndex={0} aria-label="Open gift">
        <div className="gift-light" />
        <div className="gift-lid"><span className="bow-l" /><span className="bow-r" /></div>
        <div className="gift-box" />
        <div className="gift-ribbon-v" />
      </div>
      <AnimatePresence mode="wait">
        <motion.p key={taps} className="hint" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          {opening ? '✨' : texts[Math.min(taps, texts.length - 1)]}
        </motion.p>
      </AnimatePresence>
    </div>
  )
}

function Lightbox({ photos, index, onClose, setIndex }) {
  const startX = useRef(null)
  const swiped = useRef(false)
  const go = (d) => setIndex((index + d + photos.length) % photos.length)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  const p = photos[index]
  return createPortal(
    <motion.div
      className="lightbox"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => {
        if (swiped.current) { swiped.current = false; return }
        onClose()
      }}
      onPointerDown={(e) => (startX.current = e.clientX)}
      onPointerUp={(e) => {
        if (startX.current === null) return
        const dx = e.clientX - startX.current
        startX.current = null
        if (Math.abs(dx) > 50) { swiped.current = true; go(dx < 0 ? 1 : -1) }
      }}
    >
      <div className="lb-bg" style={{ backgroundImage: `url(${p.url})` }} />
      <button className="lb-nav prev" onClick={(e) => { e.stopPropagation(); go(-1) }} aria-label="Previous">‹</button>
      <motion.figure key={index} className="lb-polaroid" initial={{ scale: 0.6, rotate: -10, opacity: 0 }} animate={{ scale: 1, rotate: -1.5, opacity: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 16 }} onClick={(e) => e.stopPropagation()}>
        <img src={p.url} alt={p.caption} draggable={false} />
        <figcaption>{p.caption}</figcaption>
      </motion.figure>
      <button className="lb-nav next" onClick={(e) => { e.stopPropagation(); go(1) }} aria-label="Next">›</button>
      <span className="lb-count">{index + 1} / {photos.length}</span>
    </motion.div>,
    document.body
  )
}

function PromiseHold({ promise, onSealed }) {
  const [progress, bind, sealed] = useHold(1900, () => {
    heartBurst({ particleCount: 220, spread: 160, origin: { y: 0.7 } })
    heartRain(3500)
    sendResponse('promise_accepted')
    heartbeat(3)
    onSealed()
  })
  if (sealed) return <motion.p className="sealed-text" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring' }}>{promise.sealed}</motion.p>
  return (
    <div className="promise-hold">
      <button className={`hold-heart ${progress > 0 ? 'active' : ''}`} {...bind} style={{ '--p': progress }} aria-label="Hold to accept promise">
        <svg viewBox="0 0 100 92">
          <defs>
            <clipPath id="holdClip">
              <path d="M50 88 C10 60 0 38 8 22 C16 6 38 4 50 22 C62 4 84 6 92 22 C100 38 90 60 50 88 Z" />
            </clipPath>
          </defs>
          <path className="heart-outline" d="M50 88 C10 60 0 38 8 22 C16 6 38 4 50 22 C62 4 84 6 92 22 C100 38 90 60 50 88 Z" />
          <g clipPath="url(#holdClip)">
            <rect className="heart-liquid" x="0" y={92 - progress * 92} width="100" height="92" />
          </g>
        </svg>
        <span className="hold-emoji">🤞</span>
      </button>
      <p className="hint">{promise.holdLabel}</p>
    </div>
  )
}

export default function Surprise({ content, onReplay }) {
  const [phase, setPhase] = useState('box')
  const [lb, setLb] = useState(null)
  const [sealed, setSealed] = useState(false)
  const [portrait, setPortrait] = useState(false)
  const [movie, setMovie] = useState(false)
  const finaleRef = useRef(null)
  const photos = content.photos || []
  const S = content.surprise
  const P = content.promise
  const PT = content.portrait || {}
  const portraitPhoto = photos.find((ph) => PT.photo && ph.url.includes(PT.photo))
  const afterPromise = () => {
    // her face is drawn in the stars first, then the "I love you" finale
    if (portraitPhoto) setTimeout(() => setPortrait(true), 2600)
    else setSealed(true)
  }
  const finalH = Math.round(Math.min(190, Math.max(110, window.innerWidth * 0.3)))

  useEffect(() => {
    if (sealed) setTimeout(() => finaleRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 500)
  }, [sealed])

  return (
    <section className="stage surprise-stage">
      <AnimatePresence mode="wait">
        {phase === 'box' ? (
          <motion.div key="box" className="center-col" exit={{ opacity: 0, scale: 1.6, filter: 'blur(12px)' }} transition={{ duration: 0.6 }}>
            <h2 className="script glow">{S.boxTitle}</h2>
            <GiftBox texts={S.tapTexts} onOpen={() => setPhase('gallery')} />
          </motion.div>
        ) : (
          <motion.div key="gallery" className="gallery-wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1 }}>
            <motion.h2 className="gallery-title" initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 10, delay: 0.1 }}>
              {S.galleryTitle}
            </motion.h2>

            {photos.length > 0 ? (
              <>
                <PhotoHeart photos={photos} onOpen={setLb} text={S.heartText} />
                <div className="scroll-cue" aria-hidden><span /></div>

                <motion.h3 className="section-title" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                  {S.universeTitle}
                </motion.h3>
                <Carousel3D photos={photos} onOpen={setLb} />
                <p className="hint">{S.galleryHint}</p>
                {content.jar && <ReasonJar jar={content.jar} />}
              </>
            ) : (
              <p className="hint">(photos are loading… 💗)</p>
            )}

            <motion.div className="promise-outer" initial={{ opacity: 0, y: 60 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8 }}>
              <Tilt className="glass promise-card">
                <h3 className="script">{P.title}</h3>
                <p className="promise-text">{P.text}</p>
                <PromiseHold promise={P} onSealed={afterPromise} />
              </Tilt>
            </motion.div>

            {sealed && (
              <motion.div ref={finaleRef} className="finale" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
                <ParticleText text={P.finalLine} height={finalH} />
                <div className="final-hug"><HugScene /></div>
                <p className="final-sign">— {content.fromName} 🐻💗</p>
                {content.wishes && <WishSky wishes={content.wishes} />}
                {content.movie && (
                  <motion.button className="btn-love big shine movie-btn" onClick={() => setMovie(true)} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
                    {content.movie.button}
                  </motion.button>
                )}
                <Fireworks duration={9000} rate={420} />
              </motion.div>
            )}

            <button className="replay" onClick={onReplay}>↺ replay from the start</button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {portrait && (
          <SkyPortrait
            photoUrl={portraitPhoto.url}
            crop={PT.crop || [0.15, 0.04, 0.72, 0.53]}
            captionStart={PT.captionStart}
            captionEnd={PT.captionEnd}
            onDone={() => { setPortrait(false); setSealed(true) }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {movie && <MovieEnding movie={content.movie} onClose={() => setMovie(false)} />}
      </AnimatePresence>

      <AnimatePresence>
        {lb !== null && photos[lb] && <Lightbox photos={photos} index={lb} setIndex={setLb} onClose={() => setLb(null)} />}
      </AnimatePresence>
    </section>
  )
}
