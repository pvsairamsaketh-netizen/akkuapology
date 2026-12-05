import { useEffect } from 'react'
import { heartRain } from './confetti'

/**
 * Phone magic: tilting the phone (or moving the mouse) moves the sky in 3D depth,
 * and shaking the phone makes it rain hearts.
 */
export function enableMotion() {
  // iPhone needs permission from a tap; Android works without asking
  try {
    const D = window.DeviceOrientationEvent
    if (D && typeof D.requestPermission === 'function') D.requestPermission().catch(() => {})
    const M = window.DeviceMotionEvent
    if (M && typeof M.requestPermission === 'function') M.requestPermission().catch(() => {})
  } catch { /* ignore */ }
}

export default function PhoneMagic() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const root = document.documentElement
    let tx = 0, ty = 0, cx = 0, cy = 0, raf
    const loop = () => {
      cx += (tx - cx) * 0.08
      cy += (ty - cy) * 0.08
      root.style.setProperty('--tilt-x', cx.toFixed(3))
      root.style.setProperty('--tilt-y', cy.toFixed(3))
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    const onOrient = (e) => {
      if (e.gamma == null) return
      tx = Math.max(-1, Math.min(1, e.gamma / 30))
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30))
    }
    const onMouse = (e) => {
      if (e.pointerType !== 'mouse') return
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
    }
    let last = 0
    const onShake = (e) => {
      const a = e.accelerationIncludingGravity || e.acceleration
      if (!a) return
      const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0)
      const now = Date.now()
      if (g > 24 && now - last > 1800) { last = now; heartRain(1400) }
    }
    window.addEventListener('deviceorientation', onOrient)
    window.addEventListener('devicemotion', onShake)
    window.addEventListener('pointermove', onMouse, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('deviceorientation', onOrient)
      window.removeEventListener('devicemotion', onShake)
      window.removeEventListener('pointermove', onMouse)
    }
  }, [])
  return null
}
