import { DPR, LITE } from '../perf'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Bear from './Bear'

const T_GATHER = 11500 // lanterns start flying into the heart
const GATHER_MS = 3400
const T_FORMED = T_GATHER + GATHER_MS
const T_END = T_FORMED + 6200

const heartXY = (t) => [16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]
const HEART_POLY = Array.from({ length: 200 }, (_, i) => heartXY((i / 200) * Math.PI * 2))
function insideHeart(x, y) {
  let inside = false
  for (let i = 0, j = HEART_POLY.length - 1; i < HEART_POLY.length; j = i++) {
    const [xi, yi] = HEART_POLY[i]
    const [xj, yj] = HEART_POLY[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
const clamp01 = (x) => Math.max(0, Math.min(1, x))

/** Pre-rendered glowing lantern sprite (body + warm glow + flame). */
function makeSprite(top, mid, bottom, glow) {
  const S = 128
  const cv = document.createElement('canvas')
  cv.width = cv.height = S
  const g = cv.getContext('2d')
  const cx = S / 2
  const cy = S / 2
  const rg = g.createRadialGradient(cx, cy, 0, cx, cy, S / 2)
  rg.addColorStop(0, `rgba(${glow},0.55)`)
  rg.addColorStop(0.3, `rgba(${glow},0.22)`)
  rg.addColorStop(1, `rgba(${glow},0)`)
  g.fillStyle = rg
  g.fillRect(0, 0, S, S)
  const bw = S * 0.13
  const bh = S * 0.17
  const lg = g.createLinearGradient(0, cy - bh, 0, cy + bh)
  lg.addColorStop(0, top)
  lg.addColorStop(0.55, mid)
  lg.addColorStop(1, bottom)
  g.fillStyle = lg
  g.beginPath()
  g.moveTo(cx - bw, cy - bh)
  g.quadraticCurveTo(cx, cy - bh * 1.3, cx + bw, cy - bh)
  g.lineTo(cx + bw * 0.74, cy + bh)
  g.quadraticCurveTo(cx, cy + bh * 1.12, cx - bw * 0.74, cy + bh)
  g.closePath()
  g.fill()
  g.strokeStyle = 'rgba(255,255,255,0.35)'
  g.lineWidth = 1
  g.beginPath()
  g.moveTo(cx, cy - bh * 1.15)
  g.lineTo(cx, cy + bh * 1.05)
  g.stroke()
  const fg = g.createRadialGradient(cx, cy + bh * 0.6, 0, cx, cy + bh * 0.6, bw * 1.1)
  fg.addColorStop(0, 'rgba(255,255,235,1)')
  fg.addColorStop(1, 'rgba(255,255,235,0)')
  g.fillStyle = fg
  g.beginPath()
  g.arc(cx, cy + bh * 0.6, bw * 1.1, 0, Math.PI * 2)
  g.fill()
  return cv
}

export default function Lanterns({ content, onDone }) {
  const t = content.intro
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const [cap, setCap] = useState(-1)
  const [formed, setFormed] = useState(false)

  // captions + finish
  useEffect(() => {
    const caps = t.lanternCaptions
    const step = (T_GATHER + 600) / caps.length
    const timers = caps.map((_, i) => setTimeout(() => setCap(i), 900 + i * step))
    timers.push(setTimeout(() => setFormed(true), T_FORMED - 300))
    timers.push(setTimeout(onDone, T_END))
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const sprites = [
      makeSprite('#fff6cf', '#ffbf5a', '#ff7a3d', '255,170,80'),
      makeSprite('#fff6cf', '#ffd27a', '#ffa040', '255,200,110'),
      makeSprite('#fff0f6', '#ff9fc0', '#ff4f86', '255,110,160'),
      makeSprite('#fff0f6', '#ffb3c7', '#e0508a', '255,140,190'),
    ]
    let W = 0
    let H = 0
    let horizon = 0
    let dpr = 1
    let raf
    const pointer = { x: -9999, y: -9999 }
    const words = t.lanternWords || []

    const resize = () => {
      dpr = Math.min(DPR, LITE ? 1.25 : 1.75)
      W = wrapRef.current.clientWidth
      H = wrapRef.current.clientHeight
      horizon = H * 0.74
      canvas.width = W * dpr
      canvas.height = H * dpr
      canvas.style.width = W + 'px'
      canvas.style.height = H + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const small = W < 600
    const COUNT = LITE ? (small ? 95 : 130) : small ? 130 : 210
    const lanterns = []
    for (let i = 0; i < COUNT; i++) {
      // heart target: mostly filled area, some outline for a crisp edge
      let hx, hy
      if (i % 3 === 0) {
        ;[hx, hy] = heartXY((i / COUNT) * Math.PI * 2 * 3)
      } else {
        do {
          hx = (Math.random() - 0.5) * 34
          hy = -17 + Math.random() * 30
        } while (!insideHeart(hx, hy))
      }
      const z = 0.3 + Math.random() * 0.7
      const pre = i < COUNT * 0.18
      lanterns.push({
        z,
        sprite: sprites[(Math.random() * sprites.length) | 0],
        spawnAt: pre ? 0 : 300 + Math.random() * (T_GATHER - 1800),
        alive: pre,
        x: Math.random() * W,
        y: pre ? Math.random() * horizon * 0.85 : horizon - 4,
        ph: Math.random() * Math.PI * 2,
        hx, hy,
        word: null,
        fromBoat: false,
      })
    }
    // Dudu releases the word lanterns from the boat, one after another
    words.forEach((w, i) => {
      lanterns.push({
        z: 0.88 + Math.random() * 0.12,
        sprite: sprites[i % 2 ? 2 : 0],
        spawnAt: 700 + i * ((T_GATHER - 1800) / Math.max(1, words.length)),
        alive: false,
        x: 0, y: 0,
        ph: Math.random() * Math.PI * 2,
        ...(() => { let hx, hy; do { hx = (Math.random() - 0.5) * 26; hy = -12 + Math.random() * 22 } while (!insideHeart(hx, hy)); return { hx, hy } })(),
        word: w,
        fromBoat: true,
        dir: i % 2 ? 1 : -1,
      })
    })
    lanterns.sort((a, b) => a.z - b.z)

    const stars = Array.from({ length: small ? 90 : 160 }, () => ({ x: Math.random(), y: Math.random() * 0.7, r: Math.random() * 1.2 + 0.2, p: Math.random() * 6 }))

    let start = null
    let last = 0
    const frame = (now) => {
      if (start === null) { start = now; last = now }
      const T = reduce ? T_FORMED + 100 : now - start
      const f = Math.min(4, (now - last) / 16.67)
      last = now
      ctx.clearRect(0, 0, W, H)

      // twinkling stars
      for (const s of stars) {
        ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(s.p + T * 0.0012))
        ctx.fillStyle = '#fff'
        ctx.fillRect(s.x * W, s.y * H, s.r, s.r)
      }
      ctx.globalAlpha = 1

      const gp = ease(clamp01((T - T_GATHER) / GATHER_MS))
      const short = H < 560
      const heartW = Math.min(W * (small ? 0.8 : 0.62), H * (short ? 0.42 : 0.52))
      const k = heartW / 34
      const hcx = W / 2
      const hcy = H * (short ? 0.5 : 0.42)
      // heartbeat once formed
      const beatT = Math.max(0, T - T_FORMED) / 1000
      const beatPhase = (beatT * 1.25) % 1
      const beat = T > T_FORMED ? 1 + 0.05 * Math.exp(-((beatPhase - 0.08) ** 2) / 0.004) + 0.035 * Math.exp(-((beatPhase - 0.3) ** 2) / 0.004) : 1

      // soft heart aura
      if (gp > 0) {
        const aura = ctx.createRadialGradient(hcx, hcy, 0, hcx, hcy, heartW * 0.9 * beat)
        aura.addColorStop(0, `rgba(255,120,170,${0.35 * gp})`)
        aura.addColorStop(0.6, `rgba(255,90,140,${0.12 * gp})`)
        aura.addColorStop(1, 'rgba(255,90,140,0)')
        ctx.fillStyle = aura
        ctx.fillRect(0, 0, W, H)
      }

      const boatX = W / 2
      const boatY = horizon - Math.min(W * 0.46, H * 0.38, 340) * 0.18

      for (const l of lanterns) {
        if (!l.alive) {
          if (T < l.spawnAt && T < T_GATHER) continue
          l.alive = true
          if (l.fromBoat) { l.x = boatX + 18; l.y = boatY; l.vx = (l.dir || 1) * (1.1 + Math.random() * 1.3) } else if (T >= T_GATHER) { l.x = Math.random() * W; l.y = H + 30 } else { l.x = Math.random() * W; l.y = horizon - 2 }
        }
        const baseS = (small ? 15 : 18) + l.z * (small ? 20 : 26)
        const sway = Math.sin(T * 0.0011 + l.ph) * (0.35 + l.z * 0.4)
        if (gp <= 0) {
          l.y -= (0.22 + l.z * 0.55) * f
          l.x += sway * 0.6 * f
          if (l.vx) { l.x += l.vx * f; l.vx *= Math.pow(0.985, f) }
          if (l.y < -60 && !l.word) { l.y = horizon - 2; l.x = Math.random() * W }
        } else {
          // time-based glide into the heart: finishes on time even on slow phones
          if (l.gx === undefined) { l.gx = l.x; l.gy = l.y; l.gd = (1 - l.z) * 700 + Math.random() * 400 }
          const tx = hcx + l.hx * k * beat
          const ty = hcy + l.hy * k * beat
          const e = ease(clamp01((T - T_GATHER - l.gd) / (GATHER_MS - l.gd)))
          l.x = l.gx + (tx - l.gx) * e + sway * 4 * (1 - e)
          l.y = l.gy + (ty - l.gy) * e
        }
        // gentle push from her finger / cursor
        const dx = l.x - pointer.x
        const dy = l.y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < 8100) {
          const d = Math.sqrt(d2) || 1
          l.x += (dx / d) * (90 - d) * 0.06
          l.y += (dy / d) * (90 - d) * 0.06
        }

        const s = baseS + ((small ? 12 : 14) + l.z * 6 - baseS) * gp
        const size = s / 0.36
        const flick = 0.85 + 0.15 * Math.sin(T * 0.012 + l.ph * 7)
        const fade = l.fromBoat ? clamp01((horizon - l.y) / 40) : clamp01((horizon - l.y) / 25)
        ctx.globalAlpha = (0.45 + 0.55 * l.z) * flick * Math.max(fade, gp)
        ctx.drawImage(l.sprite, l.x - size / 2, l.y - size / 2, size, size)

        // reflection on the lake
        if (l.y < horizon && (!LITE || l.z > 0.6)) {
          const ry = horizon + (horizon - l.y) * 0.5
          if (ry < H) {
            const ra = 0.22 * (1 - (ry - horizon) / (H - horizon)) * flick
            const rx = l.x + Math.sin(T * 0.002 + ry * 0.09) * 3
            ctx.globalAlpha = ra * (0.5 + 0.5 * l.z)
            ctx.drawImage(l.sprite, rx - size / 2, ry - size * 0.3, size, size * 0.6)
          }
        }

        // word written under the lantern while it rises
        if (l.word && gp < 1) {
          ctx.globalAlpha = (1 - gp) * clamp01((horizon - 30 - l.y) / 60) * clamp01(l.y / 120)
          ctx.font = `700 ${small ? 17 : 21}px "Caveat", cursive`
          ctx.textAlign = 'center'
          ctx.fillStyle = '#fff1e0'
          ctx.shadowColor = 'rgba(255,140,80,0.9)'
          ctx.shadowBlur = 10
          ctx.fillText(l.word, l.x, l.y + s * 1.05)
          ctx.shadowBlur = 0
        }
      }
      ctx.globalAlpha = 1
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const move = (e) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
    }
    const leave = () => { pointer.x = -9999; pointer.y = -9999 }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', leave)
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', leave)
      window.removeEventListener('resize', resize)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className={`lanterns ${formed ? 'formed' : ''}`} ref={wrapRef}>
      <div className="lan-sky" />
      <div className="lan-moon"><span /></div>
      <svg className="lan-mountains" viewBox="0 0 1200 200" preserveAspectRatio="none" aria-hidden>
        <path className="far" d="M0 200 L0 120 L90 80 L170 110 L260 55 L360 105 L450 70 L540 115 L640 60 L740 100 L830 50 L930 95 L1030 65 L1120 100 L1200 80 L1200 200 Z" />
        <path className="near" d="M0 200 L0 150 L120 120 L220 150 L330 115 L430 150 L560 125 L680 155 L800 120 L920 150 L1040 125 L1200 150 L1200 200 Z" />
      </svg>
      <div className="lan-lake">
        <div className="lan-moonpath" />
        <div className="lan-shimmer" />
      </div>

      <canvas ref={canvasRef} className="lan-canvas" />

      <div className="lan-boat">
        <div className="lan-ripples"><i /><i /><i /></div>
        <div className="lan-bears">
          <div className="lan-bubu"><Bear kind="bubu" mood={formed ? 'love' : 'normal'} /></div>
          <div className="lan-dudu"><Bear kind="dudu" mood={formed ? 'love' : 'puppy'} arms="wave" /></div>
        </div>
        <svg viewBox="0 0 300 90" className="lan-hull" aria-hidden>
          <defs>
            <linearGradient id="hull" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8a5a3c" />
              <stop offset="100%" stopColor="#3d2216" />
            </linearGradient>
          </defs>
          <path d="M4 18 Q150 34 296 18 Q270 84 150 86 Q30 84 4 18 Z" fill="url(#hull)" stroke="#2a160e" strokeWidth="3" />
          <path d="M14 26 Q150 42 286 26" fill="none" stroke="#c48a5e" strokeWidth="3" opacity=".7" />
          <text x="150" y="66" textAnchor="middle" className="lan-boatname">{content.herName} ♡ {content.hisName || 'Saki'}</text>
        </svg>
      </div>

      <div className="lan-top">
        <motion.p className="lan-eyebrow" initial={{ opacity: 0, letterSpacing: '1em' }} animate={{ opacity: 1, letterSpacing: window.innerWidth < 440 ? '0.2em' : '0.42em' }} transition={{ duration: 1.8 }}>
          {t.lanternEyebrow}
        </motion.p>
        <AnimatePresence mode="wait">
          {formed ? (
            <motion.div key="final" className="lan-final" initial={{ opacity: 0, scale: 0.8, filter: 'blur(14px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1.2, ease: [0.2, 0.8, 0.2, 1] }}>
              <h2>{t.lanternFinal}</h2>
              <p>{t.lanternFinalSub}</p>
            </motion.div>
          ) : cap >= 0 ? (
            <motion.p key={cap} className="lan-caption" initial={{ opacity: 0, y: 12, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(8px)', transition: { duration: 0.4 } }} transition={{ duration: 0.6 }}>
              {t.lanternCaptions[cap]}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  )
}
