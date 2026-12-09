export function Logo({ compact = false }: { compact?: boolean }) {
  return <div className="logo"><div className="logo-mark"><span>V</span><i /><i /></div>{!compact && <div><strong>Voratissa</strong><small>Tecnologia para a Justiça</small></div>}</div>
}
