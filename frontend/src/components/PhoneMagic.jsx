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
    // move only the layers that need it (no whole-page style recalculation),
    // and stop working entirely once the motion has settled
    const LAYERS = [['.sky .stars', -14, -14], ['.nebula', -34, -26], ['.floating-hearts', 22, 18], ['.lan-moon', -18, -12], ['.lan-mountains', -10, 0]]
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0
    const apply = () => {
      for (const [sel, mx, my] of LAYERS) {
        const el = document.querySelector(sel)
        if (el) el.style.translate = `${(cx * mx).toFixed(1)}px ${(cy * my).toFixed(1)}px`
      }
    }
    const loop = () => {
      cx += (tx - cx) * 0.08
      cy += (ty - cy) * 0.08
      apply()
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(loop) : 0
    }
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop) }
    const onOrient = (e) => {
      if (e.gamma == null) return
      tx = Math.max(-1, Math.min(1, e.gamma / 30))
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30))
      kick()
    }
    const onMouse = (e) => {
      if (e.pointerType !== 'mouse') return
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
      kick()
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
