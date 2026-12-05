import { DPR, TOUCH } from '../perf'
import { useEffect, useRef } from 'react'

const COLORS = ['#ff4f86', '#ff8fb1', '#ffd1e0', '#ffffff', '#ffb3c7', '#e0a3ff']
const INTERACTIVE = 'button, a, [role="button"], .wipe-target, .holdable, .carousel, .constellation svg, .ph-card'

function heartPath(ctx, x, y, s) {
  ctx.beginPath()
  ctx.moveTo(x, y + s * 0.3)
  ctx.bezierCurveTo(x - s, y - s * 0.4, x - s * 0.5, y - s * 1.1, x, y - s * 0.5)
  ctx.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s, y - s * 0.4, x, y + s * 0.3)
  ctx.closePath()
}

/** Glowing heart cursor (desktop), sparkle trail, and a shockwave ripple + heart burst on every tap. */
export default function CursorTrail() {
  const ref = useRef(null)
  const ringRef = useRef(null)
  const dotRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const fine = window.matchMedia('(pointer: fine)').matches
    if (fine) document.documentElement.classList.add('custom-cursor')
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    let parts = []
    let rings = []
    let raf
    let last = 0
    const mouse = { x: -100, y: -100 }
    const ring = { x: -100, y: -100 }

    const resize = () => {
      const dpr = DPR
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()

    const add = (x, y, n, power) => {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2
        const v = Math.random() * power
        parts.push({
          x, y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v - (power > 2 ? 1.5 : 0.4),
          life: 1,
          size: 3 + Math.random() * (power > 2 ? 7 : 4),
          color: COLORS[(Math.random() * COLORS.length) | 0],
          heart: Math.random() < 0.6,
        })
      }
      if (parts.length > 400) parts = parts.slice(-400)
    }

    const onMove = (e) => {
      mouse.x = e.clientX
      mouse.y = e.clientY
      if (fine && ringRef.current) {
        const hot = e.target instanceof Element && e.target.closest(INTERACTIVE)
        ringRef.current.classList.toggle('hot', !!hot)
      }
      if (TOUCH) return
      const now = performance.now()
      if (now - last < 18) return
      last = now
      add(e.clientX, e.clientY, 2, 1.2)
    }
    const onDown = (e) => {
      add(e.clientX, e.clientY, 16, 4.5)
      rings.push({ x: e.clientX, y: e.clientY, r: 4, life: 1 })
      ringRef.current?.classList.add('press')
    }
    const onUp = () => ringRef.current?.classList.remove('press')

    let dirty = true
    const tick = () => {
      if (!parts.length && !rings.length && !fine) {
        if (dirty) { ctx.clearRect(0, 0, canvas.width, canvas.height); dirty = false }
        raf = requestAnimationFrame(tick)
        return
      }
      dirty = true
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      for (const r of rings) {
        r.r += (90 - r.r) * 0.09
        r.life -= 0.028
        ctx.globalAlpha = Math.max(0, r.life)
        ctx.strokeStyle = '#ffb3c7'
        ctx.lineWidth = 2 * r.life + 0.5
        ctx.beginPath()
        ctx.arc(r.x, r.y, r.r, 0, Math.PI * 2)
        ctx.stroke()
      }
      rings = rings.filter((r) => r.life > 0)
      for (const p of parts) {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.04
        p.life -= 0.018
        ctx.globalAlpha = Math.max(0, p.life)
        ctx.fillStyle = p.color
        ctx.shadowColor = p.color
        ctx.shadowBlur = 8
        if (p.heart) heartPath(ctx, p.x, p.y, p.size)
        else {
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.size * 0.35, 0, Math.PI * 2)
        }
        ctx.fill()
      }
      ctx.globalAlpha = 1
      ctx.shadowBlur = 0
      parts = parts.filter((p) => p.life > 0)

      if (fine && ringRef.current && dotRef.current) {
        ring.x += (mouse.x - ring.x) * 0.18
        ring.y += (mouse.y - ring.y) * 0.18
        ringRef.current.style.transform = `translate(${ring.x}px, ${ring.y}px)`
        dotRef.current.style.transform = `translate(${mouse.x}px, ${mouse.y}px)`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    window.addEventListener('resize', resize)
    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('resize', resize)
    }
  }, [])

  return (
    <>
      <canvas ref={ref} className="cursor-trail" aria-hidden />
      <div ref={ringRef} className="cursor-ring" aria-hidden><span /></div>
      <div ref={dotRef} className="cursor-dot" aria-hidden>♥</div>
    </>
  )
}
