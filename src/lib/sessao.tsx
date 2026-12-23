import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import type { Session } from "@supabase/supabase-js"
import { supabase, type Tabela } from "./supabase"

export type Perfil = Tabela<"usuarios"> & { escritorio: Tabela<"escritorios"> | null }

type Estado = {
  carregando: boolean
  sessao: Session | null
  perfil: Perfil | null
  /** Link de recuperação ou de convite aberto: a pessoa precisa definir a senha. */
  definirSenha: boolean
  recarregar: () => Promise<void>
  senhaDefinida: () => void
}

const Contexto = createContext<Estado | null>(null)
function linkDeSenha() {
  const h = window.location.hash + window.location.search
  return /type=(recovery|invite)/.test(h) || window.location.pathname.startsWith("/definir-senha")
}

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [carregando, setCarregando] = useState(true)
  const [sessao, setSessao] = useState<Session | null>(null)
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [definirSenha, setDefinirSenha] = useState(linkDeSenha)

  const carregarPerfil = useCallback(async (s: Session | null) => {
    if (!s) {
      setPerfil(null)
      return
    }
    const { data } = await supabase.from("usuarios").select("*, escritorio:escritorios(*)").eq("id", s.user.id).maybeSingle()
    if (data && (!data.ultimo_acesso_em || Date.now() - new Date(data.ultimo_acesso_em).getTime() > 30 * 60000)) {
      void supabase.from("usuarios").update({ ultimo_acesso_em: new Date().toISOString() }).eq("id", s.user.id).then(() => {})
    }
    setPerfil((data as Perfil | null) ?? null)
  }, [])

  useEffect(() => {
    let ativo = true
    supabase.auth.getSession().then(async ({ data }) => {
      if (!ativo) return
      setSessao(data.session)
      await carregarPerfil(data.session)
      setCarregando(false)
    })
    const { data: sub } = supabase.auth.onAuthStateChange((evento, s) => {
      setSessao(s)
      if (evento === "PASSWORD_RECOVERY") setDefinirSenha(true)
      // Fora do callback para não travar o cliente do Supabase.
      window.setTimeout(() => carregarPerfil(s), 0)
    })
    return () => {
      ativo = false
      sub.subscription.unsubscribe()
    }
  }, [carregarPerfil])

  // Ao voltar para a aba, busca o perfil de novo: plano e situação podem ter mudado.
  useEffect(() => {
    let ultimo = Date.now()
    const f = () => {
      if (document.visibilityState !== "visible" || !sessao || Date.now() - ultimo < 20000) return
      ultimo = Date.now()
      void carregarPerfil(sessao)
    }
    document.addEventListener("visibilitychange", f)
    window.addEventListener("focus", f)
    return () => { document.removeEventListener("visibilitychange", f); window.removeEventListener("focus", f) }
  }, [sessao, carregarPerfil])

  const valor: Estado = {
    carregando,
    sessao,
    perfil,
    definirSenha,
    recarregar: () => carregarPerfil(sessao),
    senhaDefinida: () => {
      setDefinirSenha(false)
      window.history.replaceState(null, "", "/")
    },
  }
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>
}

export function useSessao() {
  const c = useContext(Contexto)
  if (!c) throw new Error("useSessao fora do SessaoProvider")
  return c
}

const NOMES_PERFIL: Record<string, string> = {
  socio: "Sócio(a)",
  advogado: "Advogado(a)",
  estagiario: "Estagiário(a)",
  financeiro: "Financeiro",
  correspondente: "Correspondente",
}
const NIVEIS: Record<string, string> = { start: "Start", escritorio: "Escritório", elite: "Elite" }
/** "escritorio_10" → "Escritório 10" (rótulo curto do menu) */
export function nomePlanoCurto(id?: string | null) {
  const [nivel, faixa] = (id ?? "start_3").split("_")
  return `${NIVEIS[nivel] ?? ""}${faixa ? ` (até ${faixa})` : ""}`
}

/** Dados de exibição do usuário logado. */
export function useIdentidade() {
  const { perfil } = useSessao()
  if (!perfil) return { nome: "", primeiroNome: "", iniciais: "?", perfil: "", oab: "", escritorio: "", plano: "", diasTeste: null as number | null, cidade: "" }
  const partes = (perfil.nome ?? "").trim().split(/\s+/)
  const iniciais = ((partes[0]?.[0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase() || "?"
  const e = perfil.escritorio
  const dias = e?.status === "trialing" && e.trial_ends_at ? Math.max(0, Math.ceil((new Date(e.trial_ends_at).getTime() - Date.now()) / 864e5)) : null
  return {
    nome: perfil.nome ?? "",
    primeiroNome: partes[0] ?? "",
    iniciais,
    perfil: NOMES_PERFIL[perfil.perfil] ?? perfil.perfil,
    oab: perfil.oab_numero ? `OAB/${perfil.oab_uf ?? ""} ${perfil.oab_numero}` : "",
    escritorio: e?.nome ?? "",
    plano: e ? `Plano ${nomePlanoCurto((e as { plano?: string }).plano)}` : "",
    diasTeste: dias,
    cidade: [e?.cidade, e?.uf].filter(Boolean).join("/"),
  }
}
