export default function Envelope({ open = false, shake = false, sealBreak = false, onClick, children, label }) {
  return (
    <div
      className={`envelope ${open ? 'open' : ''} ${shake ? 'shake' : ''} ${sealBreak ? 'seal-break' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      aria-label={label || 'Open the letter'}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && onClick?.()}
    >
      <div className="env-glow" />
      <div className="env-back" />
      <div className="env-paper">{children}</div>
      <div className="env-front" />
      <div className="env-flap" />
      <div className="env-seal">
        <span className="seal-half l">❤</span>
        <span className="seal-half r">❤</span>
      </div>
    </div>
  )
}
