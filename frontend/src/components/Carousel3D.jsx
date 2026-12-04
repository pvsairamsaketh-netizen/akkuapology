import { useEffect, useRef, useState } from 'react'

function measure(n) {
  const cw = Math.round(Math.min(window.innerWidth * 0.42, window.innerHeight * 0.34, 230))
  const r = n <= 1 ? 0 : Math.round(cw / 2 / Math.tan(Math.PI / n) + cw * 0.32)
  return { cw, r }
}

/** Spinning 3D ring of polaroids. Drag / swipe to spin (with inertia), tap to open. */
export default function Carousel3D({ photos, onOpen }) {
  const n = photos.length
  const [dims, setDims] = useState(() => measure(n))
  const ring = useRef(null)
  const angle = useRef(0)
  const vel = useRef(0.15)
  const drag = useRef(null)

  useEffect(() => {
    const onResize = () => setDims(measure(n))
    onResize()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [n])

  useEffect(() => {
    let raf
    const tick = () => {
      if (!drag.current) {
        angle.current += vel.current
        vel.current += (0.15 - vel.current) * 0.02
      }
      if (ring.current) ring.current.style.transform = `translateZ(${-dims.r}px) rotateY(${angle.current}deg)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [dims.r])

  const down = (e) => {
    drag.current = { last: e.clientX, moved: 0 }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.last
    d.last = e.clientX
    d.moved += Math.abs(dx)
    angle.current += dx * 0.35
    vel.current = dx * 0.35
  }
  const up = (e) => {
    const d = drag.current
    drag.current = null
    if (d && d.moved < 6) {
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-idx]')
      if (el) onOpen(Number(el.dataset.idx))
    }
  }

  return (
    <div
      className="carousel"
      style={{ height: dims.cw * 1.55 + 60 }}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => (drag.current = null)}
    >
      <div className="ring" ref={ring}>
        {photos.map((p, i) => (
          <figure
            key={p.url}
            data-idx={i}
            className="polaroid"
            style={{ width: dims.cw, transform: `rotateY(${(360 / n) * i}deg) translateZ(${dims.r}px)` }}
          >
            <span className="tape" />
            <img src={p.url} alt={p.caption || `Us ${i + 1}`} draggable={false} loading="lazy" />
            <figcaption>{p.caption}</figcaption>
          </figure>
        ))}
      </div>
      <div className="carousel-floor" />
    </div>
  )
}
