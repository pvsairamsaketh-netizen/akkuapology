import { useEffect, useState } from 'react'

export default function Typewriter({ text, speed = 45, delay = 0, className = '', onDone }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    setN(0)
    let i = 0
    let timer
    const step = () => {
      i += 1
      setN(i)
      if (i < text.length) timer = setTimeout(step, speed)
      else onDone?.()
    }
    timer = setTimeout(step, delay)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  return (
    <span className={className}>
      {text.slice(0, n)}
      <span className={`caret ${n >= text.length ? 'done' : ''}`}>|</span>
    </span>
  )
}
