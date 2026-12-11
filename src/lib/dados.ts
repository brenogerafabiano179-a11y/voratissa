import { useCallback, useEffect, useState } from "react"
import type { SupabaseClient } from "@supabase/supabase-js"
import { supabase } from "./supabase"

/** Cliente sem tipos rígidos, usado nas telas genéricas que trabalham com várias tabelas. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db = supabase as unknown as SupabaseClient<any, "public", any>

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Linha = Record<string, any>

/** Executa uma consulta e mantém o resultado, o estado de carregamento e o erro. */
export function useConsulta<T>(executar: () => PromiseLike<{ data: T | null; error: { message: string } | null }>, deps: unknown[] = []) {
  const [dados, setDados] = useState<T | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")
  const recarregar = useCallback(async () => {
    setCarregando(true)
    const { data, error } = await executar()
    setErro(error ? error.message : "")
    setDados(data)
    setCarregando(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  useEffect(() => { recarregar() }, [recarregar])
  return { dados, carregando, erro, recarregar }
}

/** Lista uma tabela inteira (a segurança por escritório é feita pelo banco). */
export function useLista(tabela: string, select = "*", ordem: { coluna: string; asc?: boolean } = { coluna: "created_at", asc: false }, filtro?: (q: any) => any, deps: unknown[] = []) { // eslint-disable-line @typescript-eslint/no-explicit-any
  return useConsulta<Linha[]>(() => {
    let q = db.from(tabela).select(select).order(ordem.coluna, { ascending: ordem.asc ?? false })
    if (filtro) q = filtro(q)
    return q.limit(1000)
  }, [tabela, select, ordem.coluna, ordem.asc, ...deps])
}

export const moeda = (v: unknown) => (Number(v) || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
export const moedaCurta = (v: unknown) => {
  const n = Number(v) || 0
  if (Math.abs(n) >= 1_000_000) return `R$ ${(n / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`
  if (Math.abs(n) >= 10_000) return `R$ ${(n / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil`
  return moeda(n)
}
export const data = (v: unknown) => {
  if (!v) return "—"
  const s = String(v)
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(s + "T12:00:00") : new Date(s)
  return isNaN(d.getTime()) ? "—" : d.toLocaleDateString("pt-BR")
}
export const dataHora = (v: unknown) => {
  if (!v) return "—"
  const d = new Date(String(v))
  return isNaN(d.getTime()) ? "—" : d.toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" })
}
export const hora = (v: unknown) => {
  if (!v) return ""
  const s = String(v)
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return "Dia todo"
  return new Date(s).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
}
export const hojeISO = () => {
  const d = new Date()
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}
export const diasAte = (iso: unknown) => {
  if (!iso) return null
  const alvo = new Date(String(iso).slice(0, 10) + "T12:00:00").getTime()
  const hoje = new Date(hojeISO() + "T12:00:00").getTime()
  return Math.round((alvo - hoje) / 86400000)
}
export const tempoRelativo = (v: unknown) => {
  if (!v) return ""
  const min = Math.round((Date.now() - new Date(String(v)).getTime()) / 60000)
  if (min < 1) return "agora"
  if (min < 60) return `há ${min} min`
  if (min < 1440) return `há ${Math.round(min / 60)}h`
  return `há ${Math.round(min / 1440)} dia(s)`
}
export const iniciais = (nome: unknown) => String(nome ?? "?").split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "?"
export const somenteDigitos = (v: string) => v.replace(/\D/g, "")

/** Formata o número CNJ (20 dígitos) como 0000000-00.0000.0.00.0000. */
export const formatarCnj = (v: string) => {
  const d = somenteDigitos(v)
  if (d.length !== 20) return v.trim()
  return `${d.slice(0, 7)}-${d.slice(7, 9)}.${d.slice(9, 13)}.${d.slice(13, 14)}.${d.slice(14, 16)}.${d.slice(16, 20)}`
}

/** Traduz erros do banco para mensagens que o advogado entende. */
export function mensagemErro(e: unknown) {
  const m = String((e as { message?: string })?.message ?? e ?? "")
  const limite = m.match(/limite_plano:?(\w*)/)
  if (limite) {
    const nomes: Record<string, string> = {
      processos: "Você chegou ao limite de processos ativos do seu plano. Encerre ou arquive processos, ou mude de plano.",
      oabs: "Você chegou ao limite de OABs monitoradas do seu plano.",
      armazenamento: "O espaço de documentos do seu plano acabou. Apague arquivos ou mude de plano.",
      sigilo: "Processos sigilosos fazem parte do plano Escritório.",
      portal: "O portal do cliente faz parte do plano Escritório.",
      "": "Seu plano chegou ao limite de usuários. Mude de plano para convidar mais pessoas.",
    }
    return nomes[limite[1]] ?? "Este recurso não faz parte do seu plano. Veja os planos na tela Plano."
  }
  if (/campo protegido/i.test(m)) return "Este dado só pode ser alterado pela assinatura."
  if (/duplicate key|unique/i.test(m)) return "Já existe um registro com esses dados."
  if (/row-level security|permission denied|42501/i.test(m)) return "Seu perfil não tem permissão para esta ação."
  if (/violates check constraint/i.test(m)) return "Algum campo tem um valor que não é aceito. Confira e tente de novo."
  if (/null value/i.test(m)) return "Preencha os campos obrigatórios."
  if (/foreign key/i.test(m)) return "Este registro está ligado a outros e não pode ser removido."
  if (/fetch|network/i.test(m)) return "Sem conexão com o servidor. Verifique a internet."
  return m || "Não foi possível concluir. Tente novamente."
}
