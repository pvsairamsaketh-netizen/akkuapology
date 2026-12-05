import { LITE } from '../perf'
import { useMemo } from 'react'

const GLYPHS = ['💗', '💕', '💖', '🤍', '❤️', '💞', '✨']

export default function FloatingHearts({ count = LITE ? 9 : 18 }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        glyph: GLYPHS[i % GLYPHS.length],
        left: Math.random() * 100,
        size: 12 + Math.random() * 22,
        duration: 12 + Math.random() * 14,
        delay: -Math.random() * 26,
        drift: (Math.random() - 0.5) * 120,
      })),
    [count]
  )
  return (
    <div className="floating-hearts" aria-hidden>
      {hearts.map((h) => (
        <span
          key={h.id}
          style={{
            left: `${h.left}%`,
            fontSize: h.size,
            animationDuration: `${h.duration}s`,
            animationDelay: `${h.delay}s`,
            '--drift': `${h.drift}px`,
          }}
        >
          {h.glyph}
        </span>
      ))}
    </div>
  )
}
