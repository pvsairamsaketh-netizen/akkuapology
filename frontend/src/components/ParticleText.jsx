import { DPR, LITE, FX } from '../perf'
import { useEffect, useRef } from 'react'

const COLORS = ['#ffffff', '#ffe3ec', '#ffd1e0', '#ff8fb1', '#ff4f86', '#e0a3ff', '#ffd27a']

/**
 * Text drawn by thousands of glowing particles that fly in from the void,
 * shimmer, and scatter away from your finger / cursor.
 */
export default function ParticleText({ text, height = 180, font = 'Dancing Script', weight = 700, maxSize = 190, className = '' }) {
  const wrap = useRef(null)
  const cvs = useRef(null)

  useEffect(() => {
    const canvas = cvs.current
    const ctx = canvas.getContext('2d')
    let parts = []
    let raf
    let w = 0
    let h = 0
    let alive = true
    const pointer = { x: -9999, y: -9999 }
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const build = async () => {
      try { await document.fonts.load(`${weight} 80px "${font}"`) } catch { /* fallback font */ }
      if (!alive || !wrap.current) return
      const dpr = DPR
      w = wrap.current.clientWidth
      h = height
      canvas.width = w * dpr
      canvas.height = h * dpr
      canvas.style.width = w + 'px'
      canvas.style.height = h + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const off = document.createElement('canvas')
      off.width = w
      off.height = h
      const o = off.getContext('2d', { willReadFrequently: true })
      let size = maxSize
      o.font = `${weight} ${size}px "${font}"`
      const mw = o.measureText(text).width
      if (mw > w * 0.92) size = (size * w * 0.92) / mw
      size = Math.min(size, h * 0.82)
      o.font = `${weight} ${size}px "${font}"`
      o.textAlign = 'center'
      o.textBaseline = 'middle'
      o.fillStyle = '#fff'
      o.fillText(text, w / 2, h / 2)
      const data = o.getImageData(0, 0, w, h).data
      let gap = Math.max(3, Math.round(size / 40))
      let targets = []
      const sample = () => {
        targets = []
        for (let y = 0; y < h; y += gap) for (let x = 0; x < w; x += gap) if (data[(y * w + x) * 4 + 3] > 140) targets.push([x, y])
      }
      sample()
      while (targets.length > (LITE ? 1500 : 3200)) { gap += 1; sample() }

      const old = parts
      parts = targets.map(([tx, ty], i) => {
        const p = old[i]
        if (p) return { ...p, tx, ty }
        const a = Math.random() * Math.PI * 2
        const r = Math.max(w, h) * (0.6 + Math.random() * 0.6)
        return {
          x: reduce ? tx : w / 2 + Math.cos(a) * r,
          y: reduce ? ty : h / 2 + Math.sin(a) * r,
          vx: 0, vy: 0, tx, ty,
          r: Math.random() * 1.1 + 0.8,
          c: COLORS[(Math.random() * COLORS.length) | 0],
          ph: Math.random() * 6.28,
          k: 0.025 + Math.random() * 0.04,
        }
      })
    }
    build()

    let t = 0
    const tick = () => {
      t += 0.035
      ctx.clearRect(0, 0, w, h)
      ctx.globalCompositeOperation = 'lighter'
      for (const p of parts) {
        const dx = p.x - pointer.x
        const dy = p.y - pointer.y
        const d2 = dx * dx + dy * dy
        if (d2 < 6400) {
          const d = Math.sqrt(d2) || 1
          const f = ((80 - d) / 80) * 5
          p.vx += (dx / d) * f
          p.vy += (dy / d) * f
        }
        p.vx += (p.tx - p.x) * p.k
        p.vy += (p.ty - p.y) * p.k
        p.vx *= 0.84
        p.vy *= 0.84
        p.x += p.vx
        p.y += p.vy
        ctx.globalAlpha = 0.55 + 0.45 * Math.sin(t + p.ph)
        ctx.fillStyle = p.c
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, 6.283)
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    const move = (e) => {
      const r = canvas.getBoundingClientRect()
      pointer.x = e.clientX - r.left
      pointer.y = e.clientY - r.top
    }
    const leave = (e) => { if (e.pointerType !== 'mouse') { pointer.x = -9999; pointer.y = -9999 } }
    let rt
    const onResize = () => { clearTimeout(rt); rt = setTimeout(build, 200) }
    window.addEventListener('pointermove', move, { passive: true })
    window.addEventListener('pointerup', leave)
    window.addEventListener('resize', onResize)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      clearTimeout(rt)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', leave)
      window.removeEventListener('resize', onResize)
    }
  }, [text, height, font, weight, maxSize])

  return (
    <div ref={wrap} className={`particle-text ${className}`} style={{ height }} role="img" aria-label={text}>
      <canvas ref={cvs} />
    </div>
  )
}
