import { useEffect, useRef, useState } from 'react'
import Bear from './Bear'
import { useHold } from './hooks'
import { heartBurst } from './confetti'

function Rain({ n = 14 }) {
  return (
    <div className="rain">
      {Array.from({ length: n }, (_, i) => (
        <i key={i} style={{ left: `${(i / n) * 100}%`, animationDelay: `${(i % 5) * 0.17}s` }} />
      ))}
    </div>
  )
}

function Hearts({ n = 10 }) {
  return (
    <div className="scene-hearts">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} style={{ left: `${10 + ((i * 37) % 80)}%`, animationDelay: `${i * 0.3}s`, fontSize: 14 + (i % 4) * 6 }}>
          {['💗', '💕', '💖', '❤️'][i % 4]}
        </span>
      ))}
    </div>
  )
}

function Bubble({ children, className = '', style }) {
  return <div className={`bubble ${className}`} style={style}>{children}</div>
}

/** Index that advances over time (scenes remount every chapter). */
function useTimeline(steps) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const timers = steps.slice(1).map((s, k) => setTimeout(() => setI(k + 1), s))
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return i
}

function Angry() {
  return (
    <div className="scene scene-angry">
      <div className="cloud" style={{ left: '4%', top: '0%' }}>
        <span>☁️</span>
        <Rain />
      </div>
      <div className="actor actor-left shake-soft"><Bear kind="bubu" mood="angry" /></div>
      <Bubble className="b-mid pop" style={{ animationDelay: '.9s' }}>Hmph! 😤</Bubble>
      <div className="actor actor-peek"><Bear kind="dudu" mood="sad" /></div>
      <span className="sweat">💧</span>
    </div>
  )
}

function Flowers() {
  return (
    <div className="scene scene-flowers">
      <div className="actor actor-left turn-away"><Bear kind="bubu" mood="angry" /></div>
      <Bubble className="b-left pop" style={{ animationDelay: '2.4s' }}>hmph. no. 🙅‍♀️</Bubble>
      <div className="actor actor-right walk-in">
        <Bear kind="dudu" mood="puppy" arms="offer" />
        <span className="prop prop-flowers">💐</span>
      </div>
      <Bubble className="b-right pop" style={{ animationDelay: '1.4s' }}>for you Bubu 🥺</Bubble>
    </div>
  )
}

function Dance() {
  const [jumps, setJumps] = useState(0)
  const [pops, setPops] = useState([])
  const jump = () => {
    setJumps((j) => j + 1)
    const id = Math.random()
    setPops((p) => [...p, { id, x: 50 + Math.random() * 36 }])
    setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 1300)
    navigator.vibrate?.(12)
  }
  const giggle = jumps >= 3
  return (
    <div className="scene scene-dance">
      <div className="disco" />
      <div className="notes"><span>♪</span><span>♫</span><span>♪</span><span>♬</span></div>
      <div className="actor actor-left peek-in"><Bear kind="bubu" mood={giggle ? 'happy' : 'normal'} /></div>
      <Bubble key={giggle ? 'g' : 'p'} className="b-left pop" style={{ animationDelay: giggle ? '0s' : '1.6s' }}>
        {giggle ? 'hehe 🤭' : '...👀'}
      </Bubble>
      <div className="actor actor-right clickable" onPointerDown={jump} role="button" aria-label="Make Dudu jump">
        <div key={jumps} className={jumps ? 'jump' : ''}>
          <div className="dance">
            <div className="sign">SORRY 🥺</div>
            <Bear kind="dudu" mood="happy" arms="wave" />
          </div>
        </div>
      </div>
      {pops.map((p) => (
        <span key={p.id} className="pop-heart" style={{ left: `${p.x}%` }}>💗</span>
      ))}
    </div>
  )
}

function Ears() {
  const i = useTimeline([0, 3000])
  return (
    <div className="scene scene-ears">
      <div className="actor actor-left lean-in"><Bear kind="bubu" mood={i ? 'happy' : 'normal'} /></div>
      {i > 0 && <span className="tiny-heart pop">💗</span>}
      <div className="actor actor-right bow"><Bear kind="dudu" mood="puppy" arms="ears" /></div>
      <Bubble className="b-right pop" style={{ animationDelay: '.6s' }}>sorry sorry sorry 🙇‍♂️</Bubble>
    </div>
  )
}

/** Interactive: rub over Bubu to wipe her tears. */
function Console({ onSolved }) {
  const [wipes, setWipes] = useState(0)
  const [sparkles, setSparkles] = useState([])
  const dist = useRef(0)
  const last = useRef(null)
  const solved = wipes >= 3

  useEffect(() => {
    if (solved) {
      heartBurst({ particleCount: 60, spread: 80, origin: { y: 0.5 } })
      onSolved?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [solved])

  const addSparkle = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    const id = Math.random()
    setSparkles((s) => [...s.slice(-8), { id, x: e.clientX - r.left, y: e.clientY - r.top }])
    setTimeout(() => setSparkles((s) => s.filter((q) => q.id !== id)), 800)
  }
  const wipe = () => {
    setWipes((w) => Math.min(3, w + 1))
    navigator.vibrate?.(12)
  }
  const onMove = (e) => {
    if (solved) return
    const p = [e.clientX, e.clientY]
    if (last.current) {
      dist.current += Math.hypot(p[0] - last.current[0], p[1] - last.current[1])
      if (dist.current > 160) {
        dist.current = 0
        wipe()
        addSparkle(e)
      }
    }
    last.current = p
  }

  const mood = solved ? 'happy' : wipes === 0 ? 'sad' : 'closed'
  return (
    <div className={`scene scene-console ${solved ? 'solved' : ''}`}>
      <div className={`cloud ${solved ? 'fade-out' : ''}`} style={{ left: '4%', top: '0%' }}>
        <span>🌧️</span>
        {!solved && <Rain n={10} />}
      </div>
      {solved && <div className="rainbow">🌈</div>}
      <div
        className={`actor actor-left wipe-target ${solved ? 'snuggle' : ''}`}
        onPointerMove={onMove}
        onPointerDown={(e) => { if (!solved) { wipe(); addSparkle(e) } }}
        onPointerLeave={() => (last.current = null)}
      >
        <Bear kind="bubu" mood={mood} />
        {sparkles.map((s) => (
          <span key={s.id} className="wipe-sparkle" style={{ left: s.x, top: s.y }}>✨</span>
        ))}
        {!solved && <div className="wipe-meter">{[0, 1, 2].map((k) => <i key={k} className={k < wipes ? 'on' : ''} />)}</div>}
      </div>
      <div className={`actor actor-right ${solved ? 'hug-in' : 'approach'}`}>
        <Bear kind="dudu" mood={solved ? 'hug' : 'sad'} arms={solved ? 'hug' : 'down'} />
      </div>
      <Bubble key={solved ? 's' : 'n'} className="b-right pop" style={{ animationDelay: solved ? '0s' : '.8s' }}>
        {solved ? "I'm here. I'm sorry. 🫂" : "Bubu... don't cry 🥺"}
      </Bubble>
      {solved && <Hearts n={8} />}
    </div>
  )
}

/** Interactive: press & hold to pull them into a hug. `auto` = already hugging. */
function Hug({ onSolved, auto = false }) {
  const [p, bind, done] = useHold(1500, () => {
    heartBurst({ particleCount: 120, spread: 120, origin: { y: 0.55 } })
    onSolved?.()
  })
  const hugged = auto || done
  const v = hugged ? 1 : p
  return (
    <div className={`scene scene-hug ${hugged ? 'hugged' : ''} ${auto ? 'auto' : 'holdable'}`} style={{ '--hug': v }} {...(auto ? {} : bind)}>
      <div className="glow-ring" />
      <div className="actor actor-left hug-l"><Bear kind="bubu" mood={v > 0.55 ? 'love' : 'happy'} arms="hug" /></div>
      <div className="actor actor-right hug-r"><Bear kind="dudu" mood={v > 0.55 ? 'love' : 'happy'} arms="hug" /></div>
      <Hearts n={hugged ? 14 : 3 + Math.round(v * 10)} />
      {!hugged && (
        <div className="hold-ring" style={{ '--p': p }}>
          <span>🫂</span>
        </div>
      )}
    </div>
  )
}

const SCENES = { angry: Angry, flowers: Flowers, dance: Dance, ears: Ears, console: Console, hug: Hug }

export default function Scene({ name, onSolved }) {
  const C = SCENES[name] || Hug
  return <C onSolved={onSolved} />
}

export function HugScene() {
  return <Hug auto />
}
