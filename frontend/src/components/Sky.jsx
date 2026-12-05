import { DPR, LITE } from '../perf'
import { useEffect, useRef } from 'react'

const GRADIENTS = ['intro', 'reels', 'loading', 'letter', 'surprise']

/** Layered night-sky: per-stage gradients that crossfade + a twinkling star canvas with shooting stars. */
export default function Sky({ stage }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let w, h, dpr, stars, raf
    let shooting = null
    let nextShoot = performance.now() + 2500
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const resize = () => {
      dpr = DPR
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = Math.round((w * h) / (LITE ? 12000 : 6500))
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.3 + 0.2,
        p: Math.random() * Math.PI * 2,
        s: Math.random() * 0.002 + 0.0006,
        pink: Math.random() < 0.18,
      }))
    }
    resize()
    window.addEventListener('resize', resize)

    let skip = false
    const draw = (t) => {
      // light devices: stars twinkle at 30fps (indistinguishable, half the work)
      if (LITE && (skip = !skip)) { raf = requestAnimationFrame(draw); return }
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        const a = reduce ? 0.7 : 0.35 + 0.65 * Math.abs(Math.sin(s.p + t * s.s))
        ctx.beginPath()
        ctx.fillStyle = s.pink ? `rgba(255,182,213,${a})` : `rgba(255,255,255,${a})`
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!reduce) {
        if (!shooting && t > nextShoot) {
          shooting = { x: Math.random() * w * 0.7 + w * 0.2, y: Math.random() * h * 0.3, life: 0 }
          nextShoot = t + 4000 + Math.random() * 5000
        }
        if (shooting) {
          shooting.life += 1
          const L = shooting.life
          const x = shooting.x - L * 9
          const y = shooting.y + L * 4.5
          const g = ctx.createLinearGradient(x, y, x + 120, y - 60)
          const alpha = Math.max(0, 1 - L / 60)
          g.addColorStop(0, `rgba(255,240,250,${alpha})`)
          g.addColorStop(1, 'rgba(255,240,250,0)')
          ctx.strokeStyle = g
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x + 120, y - 60)
          ctx.stroke()
          if (L > 60) shooting = null
        }
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <div className="sky" aria-hidden>
      {GRADIENTS.map((g) => (
        <div key={g} className={`sky-grad sky-${g} ${stage === g ? 'show' : ''}`} />
      ))}
      <div className="aurora" />
      <div className={`nebula nebula-${stage}`}>
        <i /><i /><i /><i />
      </div>
      <canvas ref={canvasRef} className="stars" />
    </div>
  )
}
