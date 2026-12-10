import { useEffect, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type ReactNode } from "react"

function useEsc(onClose: () => void) {
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    window.addEventListener("keydown", on)
    return () => window.removeEventListener("keydown", on)
  }, [onClose])
}
import { Check, ChevronDown, X } from "lucide-react"

export function PageTitle({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="page-title"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{action}</div>
}

export function Card({ children, className = "", onClick, style }: { children: ReactNode; className?: string; onClick?: () => void; style?: CSSProperties }) {
  return <section className={`card ${className} ${onClick ? "interactive" : ""}`} onClick={onClick} style={style}>{children}</section>
}

export function Button({ children, variant = "secondary", icon, ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger"; icon?: ReactNode }) {
  return <button className={`btn btn-${variant}`} {...props}>{icon}{children}</button>
}

export function IconButton({ label, children, onClick, className = "" }: { label: string; children: ReactNode; onClick?: () => void; className?: string }) {
  return <button className={`icon-btn ${className}`} aria-label={label} title={label} onClick={onClick}>{children}</button>
}

export function Input({ label, ...props }: InputHTMLAttributes<HTMLInputElement> & { label?: string }) {
  return <label className="field">{label && <span>{label}</span>}<input {...props} /></label>
}

export function Select({ label, children, value, onChange }: { label?: string; children: ReactNode; value?: string; onChange?: (value: string) => void }) {
  return <label className="field">{label && <span>{label}</span>}<div className="select-wrap"><select value={value} onChange={(e) => onChange?.(e.target.value)}>{children}</select><ChevronDown size={16} /></div></label>
}

export function Badge({ children, tone = "info" }: { children: ReactNode; tone?: "success" | "warning" | "danger" | "info" | "neutral" | "gold" }) {
  return <span className={`badge badge-${tone}`}>{children}</span>
}

export function Avatar({ initials, small = false }: { initials: string; small?: boolean }) {
  return <span className={`avatar ${small ? "avatar-small" : ""}`}>{initials}</span>
}

export function Tabs({ items, active, onChange }: { items: string[]; active: string; onChange: (value: string) => void }) {
  return <div className="tabs">{items.map((item) => <button key={item} className={active === item ? "active" : ""} onClick={() => onChange(item)}>{item}</button>)}</div>
}

export function Modal({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  useEsc(onClose)
  return <div className="overlay" onMouseDown={onClose}><div className={`modal ${wide ? "modal-wide" : ""}`} onMouseDown={(e) => e.stopPropagation()}><div className="modal-head"><h2>{title}</h2><IconButton label="Fechar" onClick={onClose}><X size={20} /></IconButton></div>{children}</div></div>
}

export function Drawer({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  useEsc(onClose)
  return <div className="overlay" onMouseDown={onClose}><aside className={`drawer ${wide ? "drawer-wide" : ""}`} onMouseDown={(e) => e.stopPropagation()}><div className="modal-head"><h2>{title}</h2><IconButton label="Fechar" onClick={onClose}><X size={20} /></IconButton></div>{children}</aside></div>
}

export function Toast({ message }: { message: string }) {
  return <div className="toast"><Check size={18} />{message}</div>
}

export function Progress({ value }: { value: number }) {
  return <div className="progress"><span style={{ width: `${value}%` }} /></div>
}

export function Table({ headers, rows, onRow }: { headers: string[]; rows: (ReactNode[])[]; onRow?: (index: number) => void }) {
  return <div className="table-wrap"><table><thead><tr>{headers.map((h) => <th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((row, i) => <tr key={i} onClick={() => onRow?.(i)} className={onRow ? "clickable" : ""}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table></div>
}

export function SectionHeading({ title, action }: { title: string; action?: ReactNode }) {
  return <div className="section-heading"><h2>{title}</h2>{action}</div>
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-illustration"><span /><span /><span /></div><h3>{title}</h3><p>{text}</p>{action}</div>
}
