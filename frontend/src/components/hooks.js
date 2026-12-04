import { useEffect, useRef, useState } from 'react'

/** Press-and-hold progress (0..1). Drains back when released. Calls onComplete once. */
export function useHold(duration, onComplete) {
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const holding = useRef(false)
  const prog = useRef(0)
  const doneRef = useRef(false)
  const cb = useRef(onComplete)
  cb.current = onComplete

  useEffect(() => {
    let raf
    let last = performance.now()
    const tick = (t) => {
      const dt = Math.min(64, t - last)
      last = t
      if (!doneRef.current) {
        const np = holding.current ? Math.min(1, prog.current + dt / duration) : Math.max(0, prog.current - dt / (duration * 0.6))
        if (np !== prog.current) {
          prog.current = np
          setProgress(np)
        }
        if (np >= 1) {
          doneRef.current = true
          holding.current = false
          setDone(true)
          navigator.vibrate?.([60, 40, 120])
          cb.current?.()
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [duration])

  const stop = () => { holding.current = false }
  const bind = {
    onPointerDown: (e) => {
      if (e.cancelable) e.preventDefault()
      holding.current = true
    },
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onContextMenu: (e) => e.preventDefault(),
  }
  return [progress, bind, done]
}

/** Heart curve point for t in [0, 2π), normalised to a 0..100 box. */
export function heartPoint(t, scale = 2.6, cx = 50, cy = 46) {
  const x = 16 * Math.sin(t) ** 3
  const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))
  return [cx + x * scale, cy + y * scale]
}
