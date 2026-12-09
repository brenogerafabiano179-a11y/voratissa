import { useEffect, useState } from "react"

const KEY = "voratissa-tema"
const EVENT = "voratissa-tema"

function read(): string {
  try { return localStorage.getItem(KEY) || "claro" } catch { return "claro" }
}

export function applyTheme(theme: string) {
  document.documentElement.dataset.vtheme = theme
  try { localStorage.setItem(KEY, theme) } catch { /* sem armazenamento */ }
  window.dispatchEvent(new Event(EVENT))
}

export function useTheme(): [string, (t: string) => void] {
  const [theme, setTheme] = useState(read)
  useEffect(() => {
    document.documentElement.dataset.vtheme = read()
    const on = () => setTheme(read())
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  return [theme, applyTheme]
}
