import confetti from 'canvas-confetti'
import { FX } from '../perf'

let heartShape
function hearts() {
  if (!heartShape && confetti.shapeFromPath) {
    heartShape = confetti.shapeFromPath({
      path: 'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z',
    })
  }
  return heartShape
}

const PINKS = ['#ff4f86', '#ff8fb1', '#ffd1e0', '#ffffff', '#e0a3ff', '#ff2d6f']

export function heartBurst(opts = {}) {
  const shape = hearts()
  confetti({
    particleCount: 120,
    spread: 100,
    startVelocity: 45,
    origin: { y: 0.6 },
    colors: PINKS,
    shapes: shape ? [shape, 'circle'] : ['circle'],
    scalar: 1.4,
    zIndex: 9999,
    ...opts,
    particleCount: Math.round((opts.particleCount || 120) * FX),
  })
}

export function heartRain(ms = 2500) {
  const end = Date.now() + ms
  const shape = hearts()
  ;(function frame() {
    confetti({ particleCount: FX < 1 ? 2 : 4, angle: 60, spread: 60, origin: { x: 0, y: 0.7 }, colors: PINKS, shapes: shape ? [shape] : ['circle'], scalar: 1.3, zIndex: 9999 })
    confetti({ particleCount: FX < 1 ? 2 : 4, angle: 120, spread: 60, origin: { x: 1, y: 0.7 }, colors: PINKS, shapes: shape ? [shape] : ['circle'], scalar: 1.3, zIndex: 9999 })
    if (Date.now() < end) requestAnimationFrame(frame)
  })()
}

/** A real heartbeat on the phone: lub-dub, lub-dub. Silently ignored where unsupported. */
export function heartbeat(times = 2) {
  const one = [70, 110, 90]
  const pattern = []
  for (let i = 0; i < times; i++) pattern.push(...one, 520)
  try { navigator.vibrate?.(pattern) } catch { /* not supported */ }
}
