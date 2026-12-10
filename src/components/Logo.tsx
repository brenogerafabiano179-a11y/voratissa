export function MarcaLogo({ size = 36 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="24" cy="7.5" r="2.6" fill="currentColor" stroke="none" />
    <path d="M24 10.5V38" strokeWidth="2.6" />
    <path d="M8 14.5h32" strokeWidth="2.6" />
    <path d="M10 14.5 5 27M10 14.5 15 27M38 14.5 33 27M38 14.5 43 27" strokeWidth="1.4" />
    <path d="M3.5 27h13a6.5 6.5 0 0 1-13 0ZM31.5 27h13a6.5 6.5 0 0 1-13 0Z" fill="currentColor" stroke="none" />
    <path d="M15 41h18" strokeWidth="3" />
    <path d="M19 38h10" strokeWidth="2" />
  </svg>
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return <div className="logo"><div className="logo-mark"><MarcaLogo /></div>{!compact && <div><strong>Direito<span style={{ color: "var(--gold)" }}>Gest</span></strong><small>Tecnologia para a Justiça</small></div>}</div>
}
