import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { heartBurst } from './confetti'

/** Shooting stars streak across the sky; catching one reveals a wish for "us". */
export default function WishSky({ wishes }) {
  const list = wishes.list
  const [stars, setStars] = useState([])
  const [caught, setCaught] = useState([])
  const caughtRef = useRef(0)
  const finished = caught.length >= list.length

  useEffect(() => {
    if (finished) return
    const spawn = () => {
      const id = Math.random()
      const dur = 3.6 + Math.random() * 1.4
      setStars((s) => [...s.slice(-4), { id, top: 6 + Math.random() * 46, dur, tilt: 14 + Math.random() * 14 }])
      setTimeout(() => setStars((s) => s.filter((x) => x.id !== id)), dur * 1000)
    }
    spawn()
    const iv = setInterval(spawn, 1500)
    return () => clearInterval(iv)
  }, [finished])

  const catchStar = (star, e) => {
    e.stopPropagation()
    if (caughtRef.current >= list.length) return
    setStars((s) => s.filter((x) => x.id !== star.id))
    const idx = caughtRef.current
    caughtRef.current += 1
    setCaught((c) => [...c, idx])
    navigator.vibrate?.(20)
    heartBurst({ particleCount: 50, spread: 90, startVelocity: 26, scalar: 0.9, origin: { x: e.clientX / window.innerWidth, y: e.clientY / window.innerHeight } })
  }

  return (
    <div className="wish-section">
      <h3 className="section-title">{wishes.title}</h3>
      <p className="wish-sub">{wishes.subtitle}</p>
      <div className={`wish-sky ${finished ? 'done' : ''}`}>
        {stars.map((s) => (
          <button
            key={s.id}
            className="shooting-star"
            style={{ '--top': `${s.top}%`, '--tilt': `${s.tilt}deg`, animationDuration: `${s.dur}s` }}
            onPointerDown={(e) => catchStar(s, e)}
            aria-label="Catch the shooting star"
          >
            <span className="ss-tail" />
            <span className="ss-head" />
          </button>
        ))}
        <span className="wish-count">{caught.length} / {list.length}</span>
        <AnimatePresence>
          {finished && (
            <motion.p className="wish-done" initial={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1 }}>
              {wishes.done}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <div className="wish-list">
        <AnimatePresence>
          {caught.map((i) => (
            <motion.div key={i} className="wish-chip" initial={{ opacity: 0, y: -30, scale: 0.6 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 14 }}>
              <span>🌠</span> I wish {list[i]}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}
