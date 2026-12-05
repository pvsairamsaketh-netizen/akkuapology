import { DPR, LITE, FX } from '../perf'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

const COLORS = ['#ff4f86', '#ff8fb1', '#ffd1e0', '#ffffff', '#ffd27a', '#e0a3ff', '#ff2d6f']

/** Full-screen fireworks with heart-shaped bursts. Stops launching after `duration` ms. */
export default function Fireworks({ duration = 6000, rate = 380 }) {
  const ref = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let w, h, raf
    const g = 0.12
    let rockets = []
    let sparks = []
    const start = performance.now()
    let lastLaunch = 0

    const resize = () => {
      const dpr = DPR
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const launch = () => {
      const color = COLORS[(Math.random() * COLORS.length) | 0]
      rockets.push({
        x: w * (0.15 + Math.random() * 0.7),
        y: h,
        vx: (Math.random() - 0.5) * 1.6,
        vy: -Math.sqrt(2 * g * h * (0.45 + Math.random() * 0.3)),
        color,
        heart: Math.random() < 0.5,
      })
    }

    const explode = (r) => {
      const n = Math.round((r.heart ? 90 : 110) * FX)
      const s = 0.22 + Math.random() * 0.12
      for (let i = 0; i < n; i++) {
        let vx, vy
        if (r.heart) {
          const t = (i / n) * Math.PI * 2
          vx = 16 * Math.sin(t) ** 3 * s
          vy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * s
        } else {
          const a = Math.random() * Math.PI * 2
          const v = Math.random() * 5 + 1
          vx = Math.cos(a) * v
          vy = Math.sin(a) * v
        }
        sparks.push({
          x: r.x, y: r.y, vx, vy,
          life: 1,
          decay: 0.008 + Math.random() * 0.01,
          color: Math.random() < 0.8 ? r.color : '#ffffff',
          size: Math.random() * 1.6 + 1.2,
        })
      }
    }

    const tick = (t) => {
      const elapsed = t - start
      if (elapsed < duration && t - lastLaunch > rate / FX) {
        launch()
        if (Math.random() < 0.35) launch()
        lastLaunch = t
      }
      ctx.globalCompositeOperation = 'destination-out'
      ctx.fillStyle = 'rgba(0,0,0,0.22)'
      ctx.fillRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'

      rockets = rockets.filter((r) => {
        r.x += r.vx
        r.y += r.vy
        r.vy += g
        ctx.fillStyle = r.color
        ctx.beginPath()
        ctx.arc(r.x, r.y, 2.2, 0, 6.283)
        ctx.fill()
        if (r.vy >= -0.6) { explode(r); return false }
        return true
      })
      sparks = sparks.filter((s) => {
        s.x += s.vx
        s.y += s.vy
        s.vx *= 0.975
        s.vy = s.vy * 0.975 + 0.045
        s.life -= s.decay
        ctx.globalAlpha = Math.max(0, s.life)
        ctx.fillStyle = s.color
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.size, 0, 6.283)
        ctx.fill()
        return s.life > 0
      })
      ctx.globalAlpha = 1
      if (elapsed < duration || rockets.length || sparks.length) raf = requestAnimationFrame(tick)
      else ctx.clearRect(0, 0, w, h)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [duration, rate])

  return createPortal(<canvas ref={ref} className="fireworks" aria-hidden />, document.body)
}
