// Monitor de erros próprio: manda para o banco os erros não tratados do navegador.
// A equipe Growthfy vê no Painel Growthfy e recebe aviso no sino quando aparece um erro novo.
import { supabase } from "./supabase"

const enviados = new Set<string>()
let total = 0
const MAX_POR_SESSAO = 10

// Ruídos de navegador e de extensões que não são erros do DireitoGest.
const IGNORAR = [/ResizeObserver loop/i, /^Script error\.?$/i, /chrome-extension:|moz-extension:|safari-extension:/i, /Non-Error promise rejection/i, /AbortError/i, /Failed to fetch dynamically imported module/i]

export function reportarErro(erro: unknown, contexto?: string) {
  try {
    const e = erro instanceof Error ? erro : new Error(typeof erro === "string" ? erro : JSON.stringify(erro))
    const mensagem = `${contexto ? `[${contexto}] ` : ""}${e.name && e.name !== "Error" ? `${e.name}: ` : ""}${e.message}`
    const pilha = e.stack ?? ""
    if (IGNORAR.some((r) => r.test(mensagem) || r.test(pilha))) return
    if (enviados.has(mensagem) || total >= MAX_POR_SESSAO) return
    enviados.add(mensagem); total++
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    void (supabase as any).rpc("registrar_erro", {
      p_mensagem: mensagem.slice(0, 500),
      p_pilha: pilha.slice(0, 4000),
      p_url: location.pathname + location.search,
      p_navegador: navigator.userAgent.slice(0, 300),
      p_versao: __VERSAO__,
    }).then(() => {}, () => {})
  } catch {
    // O monitor nunca pode quebrar o sistema.
  }
}

export function iniciarMonitor() {
  if (__VERSAO__ === "local" && location.hostname === "localhost") return
  window.addEventListener("error", (ev) => reportarErro(ev.error ?? ev.message))
  window.addEventListener("unhandledrejection", (ev) => reportarErro(ev.reason, "promessa"))
}
