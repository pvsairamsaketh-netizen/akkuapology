import { DPR, LITE, FX } from '../perf'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'

// Timeline (ms): pencil outlines → shading → watercolour painting → golden frame
const T_LINE = 900
const LINE_MS = 6600
const T_HATCH = T_LINE + LINE_MS - 700
const HATCH_MS = 2900
const T_COLOR = T_HATCH + HATCH_MS - 500
const COLOR_MS = 4300
const T_FRAME = T_COLOR + COLOR_MS - 600
const T_END = T_FRAME + 5200

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const easeIO = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2)

function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h)
  const out = new Float32Array(w * h)
  for (let y = 0; y < h; y++) {
    let acc = 0
    for (let x = -r; x <= r; x++) acc += src[y * w + Math.min(w - 1, Math.max(0, x))]
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = acc / (2 * r + 1)
      acc += src[y * w + Math.min(w - 1, x + r + 1)] - src[y * w + Math.max(0, x - r)]
    }
  }
  for (let x = 0; x < w; x++) {
    let acc = 0
    for (let y = -r; y <= r; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x]
    for (let y = 0; y < h; y++) {
      out[y * w + x] = acc / (2 * r + 1)
      acc += tmp[Math.min(h - 1, y + r + 1) * w + x] - tmp[Math.max(0, y - r) * w + x]
    }
  }
  return out
}

/** Build a glowing pencil-sketch layer, a soft colour layer, and the order the pencil draws in. */
function prepare(img, crop, w, h) {
  const [cx, cy, cw, ch] = crop
  const sx = cx * img.naturalWidth
  const sy = cy * img.naturalHeight
  const sw = cw * img.naturalWidth
  const sh = ch * img.naturalHeight
  const mk = () => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c }

  const oval = (x, y) => {
    const dx = (x / w - 0.5) / 0.5
    const dy = (y / h - 0.48) / 0.5
    const d = Math.sqrt(dx * dx + dy * dy)
    return d < 0.72 ? 1 : d > 1 ? 0 : 1 - (d - 0.72) / 0.28
  }

  // colour layer (feathered oval)
  const color = mk()
  const cg = color.getContext('2d', { willReadFrequently: true })
  cg.drawImage(img, sx, sy, sw, sh, 0, 0, w, h)
  const id = cg.getImageData(0, 0, w, h)
  const px = id.data
  const gray = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    gray[i] = 0.299 * px[i * 4] + 0.587 * px[i * 4 + 1] + 0.114 * px[i * 4 + 2]
    const m = oval(i % w, (i / w) | 0)
    px[i * 4 + 3] = Math.round(255 * m)
  }
  cg.putImageData(id, 0, 0)

  // fine ink lines (difference-of-Gaussians): thin, delicate strokes instead of solid blobs
  const sc = w / 440
  const r1 = Math.max(1, Math.round(sc))
  const r2 = Math.max(2, Math.round(3 * sc))
  const g1 = boxBlur(boxBlur(gray, w, h, r1), w, h, r1)
  const g2 = boxBlur(boxBlur(gray, w, h, r2), w, h, r2)
  const sketch = mk()
  const sg = sketch.getContext('2d')
  const sd = sg.createImageData(w, h)
  const line = new Float32Array(w * h)
  for (let i = 0; i < w * h; i++) {
    const d = g1[i] - 0.98 * g2[i]
    const l = Math.max(0, Math.min(255, (-d - 2) * 22)) * oval(i % w, (i / w) | 0)
    line[i] = l
    sd.data[i * 4] = 255
    sd.data[i * 4 + 1] = 232
    sd.data[i * 4 + 2] = 242
    sd.data[i * 4 + 3] = l
  }
  sg.putImageData(sd, 0, 0)

  // the pencil's path: strong sketch lines, chained so it draws continuous strokes
  const pts = []
  const step = Math.max(3, Math.round(w / 130))
  for (let y = 0; y < h; y += step) for (let x = 0; x < w; x += step) {
    if (line[y * w + x] > 150) pts.push([x + (Math.random() - 0.5) * step * 0.5, y + (Math.random() - 0.5) * step * 0.5])
  }
  while (pts.length > 1900) pts.splice((Math.random() * pts.length) | 0, 1)
  const chain = []
  const used = new Uint8Array(pts.length)
  const G = step * 4
  const grid = new Map()
  pts.forEach((p, i) => { const k = `${(p[0] / G) | 0},${(p[1] / G) | 0}`; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(i) })
  let cur = pts.length ? pts.reduce((bi, p, i) => (p[1] < pts[bi][1] ? i : bi), 0) : -1
  while (cur >= 0) {
    used[cur] = 1
    chain.push(pts[cur])
    const [x0, y0] = pts[cur]
    let best = -1
    let bd = Infinity
    for (let r = 1; r <= 2 && best < 0; r++) {
      const gx = (x0 / G) | 0
      const gy = (y0 / G) | 0
      for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
        for (const j of grid.get(`${gx + dx},${gy + dy}`) || []) {
          if (used[j]) continue
          const d = (pts[j][0] - x0) ** 2 + (pts[j][1] - y0) ** 2
          if (d < bd) { bd = d; best = j }
        }
      }
    }
    if (best < 0) for (let j = 0; j < pts.length; j++) {
      if (used[j]) continue
      const d = (pts[j][0] - x0) ** 2 + (pts[j][1] - y0) ** 2
      if (d < bd) { bd = d; best = j }
    }
    cur = best
  }

  // shading: diagonal hatch strokes across the oval
  const hatch = []
  const hs = Math.max(10, w / 16)
  for (let k = -h; k < w + h; k += hs * 1.25) {
    const row = []
    for (let t = 0; t < h; t += hs * 0.75) {
      const x = k + t * 0.75 + (Math.random() - 0.5) * hs * 0.4
      const y = t
      if (x > 0 && x < w && oval(x, y) > 0.05) row.push([x, y])
    }
    if (row.length) hatch.push(...(hatch.length / 2) % 2 ? row.reverse() : row)
  }

  // painting: loose brush strokes spiralling out from the face
  const paint = []
  const fx = w * 0.45
  const fy = h * 0.45
  for (let i = 0; i < 720; i++) {
    const a = i * 0.47 + Math.random() * 0.6
    const rr = Math.sqrt(i / 720) * Math.max(w, h) * 0.62
    const x = fx + Math.cos(a) * rr
    const y = fy + Math.sin(a) * rr * 1.1
    if (x > -20 && x < w + 20 && y > -20 && y < h + 20) paint.push([x, y])
  }
  return { sketch, color, chain, hatch, paint }
}

const brushCache = new Map()
function brush(size) {
  const s = Math.max(4, Math.round(size))
  if (brushCache.has(s)) return brushCache.get(s)
  const c = document.createElement('canvas')
  c.width = c.height = s
  const g = c.getContext('2d')
  const rg = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  rg.addColorStop(0, 'rgba(0,0,0,1)')
  rg.addColorStop(0.5, 'rgba(0,0,0,0.85)')
  rg.addColorStop(1, 'rgba(0,0,0,0)')
  g.fillStyle = rg
  g.fillRect(0, 0, s, s)
  brushCache.set(s, c)
  return c
}

export default function SkyPortrait({ photoUrl, crop, captionStart, captionEnd, onDone }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const [cap, setCap] = useState(0)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const t1 = setTimeout(() => setCap(1), T_FRAME + 500)
    const t2 = setTimeout(() => doneRef.current?.(), T_END)
    return () => { clearTimeout(t1); clearTimeout(t2) }
  }, [])

  useEffect(() => {
    let raf
    let alive = true
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const img = new Image()
    img.src = photoUrl
    img.onerror = () => doneRef.current?.()
    img.onload = () => {
      if (!alive) return
      const dpr = DPR
      const W = wrapRef.current.clientWidth
      const H = wrapRef.current.clientHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
      canvas.style.width = W + 'px'
      canvas.style.height = H + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const aspect = (crop[3] * img.naturalHeight) / (crop[2] * img.naturalWidth)
      const bw = Math.min(W * (W < 600 ? 0.74 : 0.84), 500, (H * 0.6) / aspect)
      const bh = bw * aspect
      const bx = (W - bw) / 2
      const by = H * 0.53 - bh / 2
      const ls = Math.min(LITE ? 1 : Math.min(dpr, 1.5), (LITE ? 420 : 700) / bw)
      const lw = Math.round(bw * ls)
      const lh = Math.round(bh * ls)
      const L = prepare(img, crop, lw, lh)
      // bake the pencil glow once, instead of re-glowing the whole drawing every frame
      const glowSketch = document.createElement('canvas')
      glowSketch.width = lw
      glowSketch.height = lh
      const gs = glowSketch.getContext('2d')
      gs.shadowColor = 'rgba(255,120,175,0.85)'
      gs.shadowBlur = 6 * ls
      gs.drawImage(L.sketch, 0, 0)
      // soft moonlight halo, created once
      const halo = ctx.createRadialGradient(W / 2, by + bh * 0.48, 0, W / 2, by + bh * 0.48, bw * 0.8)
      halo.addColorStop(0, 'rgba(255,150,195,0.28)')
      halo.addColorStop(1, 'rgba(255,150,195,0)')

      const mk = () => { const c = document.createElement('canvas'); c.width = lw; c.height = lh; return c }
      const revSketch = mk()
      const revColor = mk()
      const rs = revSketch.getContext('2d')
      const rc = revColor.getContext('2d')
      const buffers = new Map()
      const buffer = (s) => {
        if (!buffers.has(s)) { const c = document.createElement('canvas'); c.width = c.height = s; buffers.set(s, [c, c.getContext('2d')]) }
        return buffers.get(s)
      }

      // reveal the source layer through a soft round brush at (x, y)
      const dab = (src, dst, x, y, size) => {
        const s = Math.max(4, Math.round(size / 4) * 4)
        const [tmp, tg] = buffer(s)
        tg.clearRect(0, 0, s, s)
        tg.globalCompositeOperation = 'source-over'
        tg.drawImage(src, x - s / 2, y - s / 2, s, s, 0, 0, s, s)
        tg.globalCompositeOperation = 'destination-in'
        tg.drawImage(brush(s), 0, 0)
        dst.drawImage(tmp, x - s / 2, y - s / 2)
      }

      let iLine = 0
      let iHatch = 0
      let iPaint = 0
      let tip = null
      const sparks = []
      const start = performance.now()
      const lineSize = Math.max(7, lw / 52)
      const hatchSize = Math.max(18, lw / 9)
      const paintSize = Math.max(30, lw / 6.5)

      const frame = (now) => {
        if (!alive) return
        const T = reduce ? T_END : now - start
        tip = null

        let budget = LITE ? 22 : 60
        // 1) pencil outlines
        const nl = Math.floor(easeIO(clamp01((T - T_LINE) / LINE_MS)) * L.chain.length)
        for (; iLine < nl && budget > 0; iLine++, budget--) { const [x, y] = L.chain[iLine]; dab(glowSketch, rs, x, y, lineSize); tip = [x, y] }
        // 2) shading
        const nh = Math.floor(clamp01((T - T_HATCH) / HATCH_MS) * L.hatch.length)
        for (; iHatch < nh && budget > 0; iHatch++, budget--) { const [x, y] = L.hatch[iHatch]; dab(glowSketch, rs, x, y, hatchSize); tip = [x, y] }
        // 3) watercolour painting
        const np = Math.floor(easeIO(clamp01((T - T_COLOR) / COLOR_MS)) * L.paint.length)
        for (; iPaint < np && budget > 0; iPaint++, budget--) { const [x, y] = L.paint[iPaint]; dab(L.color, rc, x, y, paintSize * (0.8 + Math.random() * 0.5)); tip = [x, y] }
        const cp = clamp01((T - T_COLOR) / COLOR_MS)

        ctx.clearRect(0, 0, W, H)
        // soft moonlight halo behind the portrait
        ctx.globalAlpha = 0.35 + 0.65 * clamp01((T - T_LINE) / 4000)
        ctx.fillStyle = halo
        ctx.fillRect(W / 2 - bw * 0.8, by + bh * 0.48 - bw * 0.8, bw * 1.6, bw * 1.6)
        ctx.globalAlpha = 1

        ctx.globalAlpha = 0.96
        ctx.drawImage(revColor, bx, by, bw, bh)
        ctx.globalAlpha = 1 - cp * 0.85
        ctx.drawImage(revSketch, bx, by, bw, bh)
        ctx.globalAlpha = 1

        // golden frame + orbiting hearts
        const fp = easeIO(clamp01((T - T_FRAME) / 1800))
        const cx = bx + bw / 2
        const cy = by + bh * 0.48
        const rx = bw * 0.54
        const ry = bh * 0.53
        if (fp > 0) {
          ctx.save()
          ctx.strokeStyle = 'rgba(255,210,122,0.9)'
          ctx.shadowColor = '#ffb347'
          ctx.shadowBlur = LITE ? 6 : 16
          ctx.lineWidth = 1.8
          ctx.beginPath()
          ctx.ellipse(cx, cy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fp)
          ctx.stroke()
          ctx.restore()
          ctx.font = `${Math.max(14, bw * 0.045)}px serif`
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          for (let k = 0; k < 12; k++) {
            if (k / 12 > fp) continue
            const a = (k / 12) * Math.PI * 2 + T * 0.0002 - Math.PI / 2
            ctx.globalAlpha = 0.9
            ctx.fillText(k % 3 === 0 ? '✨' : '💗', cx + Math.cos(a) * (rx + 16), cy + Math.sin(a) * (ry + 16))
          }
          ctx.globalAlpha = 1
        }

        // the glowing pencil / brush tip with sparkles
        if (tip) {
          const x = bx + tip[0] / ls
          const y = by + tip[1] / ls
          for (let s = 0; s < 2; s++) sparks.push({ x, y, vx: (Math.random() - 0.5) * 1.8, vy: (Math.random() - 0.5) * 1.8 - 0.4, life: 1 })
          const painting = T > T_COLOR
          const R = painting ? 26 : 16
          const g = ctx.createRadialGradient(x, y, 0, x, y, R)
          g.addColorStop(0, 'rgba(255,255,255,1)')
          g.addColorStop(0.3, painting ? 'rgba(255,214,150,0.85)' : 'rgba(255,200,225,0.85)')
          g.addColorStop(1, 'rgba(255,79,134,0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.arc(x, y, R, 0, 6.283)
          ctx.fill()
        }
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i]
          s.x += s.vx
          s.y += s.vy
          s.life -= 0.028
          if (s.life <= 0) { sparks.splice(i, 1); continue }
          ctx.globalAlpha = s.life
          ctx.fillStyle = i % 3 ? '#ffe3ec' : '#ffd27a'
          ctx.fillRect(s.x, s.y, 1.8, 1.8)
        }
        ctx.globalAlpha = 1
        raf = requestAnimationFrame(frame)
      }
      raf = requestAnimationFrame(frame)
    }
    return () => {
      alive = false
      cancelAnimationFrame(raf)
    }
  }, [photoUrl, crop])

  return createPortal(
    <motion.div className="sky-portrait" ref={wrapRef} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, filter: 'blur(12px)' }} transition={{ duration: 1.2 }}>
      <div className="sp-stars" />
      <canvas ref={canvasRef} className="sp-canvas" />
      <div className="sp-caption">
        <AnimatePresence mode="wait">
          <motion.p key={cap} initial={{ opacity: 0, y: 12, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(8px)' }} transition={{ duration: 0.8 }} className={cap ? 'end' : ''}>
            {cap ? captionEnd : captionStart}
          </motion.p>
        </AnimatePresence>
      </div>
    </motion.div>,
    document.body
  )
}
