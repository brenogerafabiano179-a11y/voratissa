import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react"
import type { Session } from "@supabase/supabase-js"
import { supabase, type Tabela } from "./supabase"

export type Perfil = Tabela<"usuarios"> & { escritorio: Tabela<"escritorios"> | null }

type Estado = {
  carregando: boolean
  sessao: Session | null
  perfil: Perfil | null
  demo: boolean
  /** Link de recuperação ou de convite aberto: a pessoa precisa definir a senha. */
  definirSenha: boolean
  recarregar: () => Promise<void>
  entrarDemo: () => void
  sairDemo: () => void
  senhaDefinida: () => void
}

const Contexto = createContext<Estado | null>(null)
const CHAVE_DEMO = "voratissa-demo"

function lerDemo() {
  try {
    return localStorage.getItem(CHAVE_DEMO) === "1"
  } catch {
    return false
  }
}

function linkDeSenha() {
  const h = window.location.hash + window.location.search
  return /type=(recovery|invite)/.test(h) || window.location.pathname.startsWith("/definir-senha")
}

export function SessaoProvider({ children }: { children: ReactNode }) {
  const [carregando, setCarregando] = useState(true)
  const [sessao, setSessao] = useState<Session | null>(null)
  const [perfil, setPerfil] = useState<Perfil | null>(null)
  const [demo, setDemo] = useState(lerDemo)
  const [definirSenha, setDefinirSenha] = useState(linkDeSenha)

  const carregarPerfil = useCallback(async (s: Session | null) => {
    if (!s) {
      setPerfil(null)
      return
    }
    const { data } = await supabase.from("usuarios").select("*, escritorio:escritorios(*)").eq("id", s.user.id).maybeSingle()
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

  const valor: Estado = {
    carregando,
    sessao,
    perfil,
    demo,
    definirSenha,
    recarregar: () => carregarPerfil(sessao),
    entrarDemo: () => {
      try {
        localStorage.setItem(CHAVE_DEMO, "1")
      } catch {
        /* sem armazenamento */
      }
      setDemo(true)
    },
    sairDemo: () => {
      try {
        localStorage.removeItem(CHAVE_DEMO)
      } catch {
        /* sem armazenamento */
      }
      setDemo(false)
    },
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
const NOMES_PORTE: Record<string, string> = { pequeno: "Pequeno", medio: "Médio", grande: "Grande" }
const NOMES_NIVEL: Record<string, string> = { essencial: "Essencial", profissional: "Profissional", avancado: "Avançado" }

/** Dados de exibição do usuário: reais quando logado, fictícios no modo demonstração. */
export function useIdentidade() {
  const { perfil, demo } = useSessao()
  if (demo || !perfil) {
    return {
      nome: "Mariana Alves",
      primeiroNome: "Mariana",
      iniciais: "MA",
      perfil: "Sócia",
      oab: "OAB/ES 12.345",
      escritorio: "Alves, Costa & Martins Advocacia",
      plano: "Médio · Profissional",
      diasTeste: null as number | null,
      cidade: "Vitória/ES",
    }
  }
  const partes = perfil.nome.trim().split(/\s+/)
  const iniciais = ((partes[0]?.[0] ?? "") + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase() || "?"
  const e = perfil.escritorio
  const dias = e?.status === "trialing" && e.trial_ends_at ? Math.max(0, Math.ceil((new Date(e.trial_ends_at).getTime() - Date.now()) / 864e5)) : null
  return {
    nome: perfil.nome,
    primeiroNome: partes[0] ?? "",
    iniciais,
    perfil: NOMES_PERFIL[perfil.perfil] ?? perfil.perfil,
    oab: perfil.oab_numero ? `OAB/${perfil.oab_uf ?? ""} ${perfil.oab_numero}` : "",
    escritorio: e?.nome ?? "",
    plano: e ? `${NOMES_PORTE[e.plano_porte]} · ${NOMES_NIVEL[e.plano_nivel]}` : "",
    diasTeste: dias,
    cidade: [e?.cidade, e?.uf].filter(Boolean).join("/"),
  }
}
