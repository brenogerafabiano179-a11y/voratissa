import { useEffect, useState, type ReactNode } from "react"
import { Lock } from "lucide-react"
import { Button, Card } from "../components/ui"
import { useSessao } from "./sessao"
import { db, type Linha } from "./dados"

export type Plano = {
  id: string
  nome: string
  preco_mensal: number
  preco_usuario_extra: number
  max_usuarios: number | null
  max_processos_ativos: number | null
  max_oabs: number | null
  armazenamento_gb: number
  recursos: string[]
  ordem: number
  nivel: "start" | "escritorio" | "elite"
  faixa_usuarios: number
  max_acoes_ia: number | null
}

export const NOMES_NIVEL: Record<string, string> = { start: "Start", escritorio: "Escritório", elite: "Elite" }
/** "escritorio_10" → "Escritório · até 10 usuários" */
export function nomePlano(id?: string | null) {
  const [nivel, faixa] = (id ?? "").split("_")
  return NOMES_NIVEL[nivel] ? `${NOMES_NIVEL[nivel]}${faixa ? ` · até ${faixa} usuários` : ""}` : ""
}

/** Nome de cada recurso que um plano pode liberar, como aparece para o cliente. */
export const NOMES_RECURSO: Record<string, string> = {
  ia: "DireitoGest IA",
  publicacoes: "Captura de publicações",
  whatsapp: "WhatsApp integrado",
  portal: "Portal do cliente",
  assinatura_eletronica: "Assinatura eletrônica",
  bi: "Relatórios e BI completos",
  sigilo: "Processos sigilosos",
  metas: "Metas da equipe",
  jurimetria: "Jurimetria",
  api: "API aberta",
  white_label: "Marca do escritório",
  controladoria: "Controladoria jurídica",
  campos_personalizados: "Campos personalizados",
  fluxos: "Fluxos automáticos",
}

let cache: Plano[] | null = null
let pedido: Promise<Plano[]> | null = null
function carregarPlanos() {
  if (cache) return Promise.resolve(cache)
  pedido ??= Promise.resolve(db.from("planos").select("*").order("ordem")).then(({ data }) => (cache = (data as Plano[] | null) ?? []))
  return pedido
}

/** Plano do escritório. No teste grátis vale o Elite da mesma faixa de usuários, como no banco. */
export function usePlano() {
  const { perfil } = useSessao()
  const [planos, setPlanos] = useState<Plano[]>(cache ?? [])
  useEffect(() => { carregarPlanos().then(setPlanos) }, [])
  const esc = perfil?.escritorio as (Linha & { plano?: string; status?: string; usuarios_extras?: number }) | null | undefined
  const contratado = planos.find((p) => p.id === (esc?.plano ?? "start_3")) ?? null
  const emTeste = esc?.status === "trialing"
  const efetivo = (emTeste && contratado ? planos.find((p) => p.id === `elite_${contratado.faixa_usuarios}`) : contratado) ?? null
  const carregado = planos.length > 0
  return {
    carregado,
    planos,
    contratado,
    efetivo,
    emTeste,
    usuariosExtras: esc?.usuarios_extras ?? 0,
    /** Enquanto carrega, libera: o banco barra de qualquer jeito. */
    tem: (recurso: string) => !carregado || Boolean(efetivo?.recursos.includes(recurso)),
    /** Plano mais barato que libera o recurso, na mesma faixa de usuários do contratado. */
    planoQueLibera: (recurso: string) => {
      const com = planos.filter((p) => p.recursos.includes(recurso))
      return com.find((p) => p.faixa_usuarios === contratado?.faixa_usuarios) ?? com[0] ?? null
    },
  }
}

/** Mostra o conteúdo só se o plano tiver o recurso; senão, o aviso de upgrade. */
export function ComRecurso({ recurso, children, navigate, compacto = false }: { recurso: string; children: ReactNode; navigate?: (r: string) => void; compacto?: boolean }) {
  const p = usePlano()
  if (p.tem(recurso)) {
    const extra = p.carregado && p.emTeste && !p.contratado?.recursos.includes(recurso)
    const alvo = extra ? p.planoQueLibera(recurso) : null
    return <>
      {extra && <div className="aviso-teste-recurso"><Lock size={14} /><span><strong>{NOMES_RECURSO[recurso] ?? recurso}</strong> é do plano {alvo ? NOMES_NIVEL[alvo.nivel] : "superior"} e está liberado durante o seu teste grátis. No plano {p.contratado?.nome ?? "contratado"}, esta tela fica bloqueada.</span>{navigate && <button onClick={() => navigate("plano")}>Ver planos</button>}</div>}
      {children}
    </>
  }
  return <Bloqueado recurso={recurso} navigate={navigate} compacto={compacto} />
}

export function Bloqueado({ recurso, navigate, compacto = false }: { recurso: string; navigate?: (r: string) => void; compacto?: boolean }) {
  const p = usePlano()
  const alvo = p.planoQueLibera(recurso)
  const nome = NOMES_RECURSO[recurso] ?? recurso
  const corpo = <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
    <span className="kpi-icon warning" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: 40, height: 40, borderRadius: 10 }}><Lock size={18} /></span>
    <div style={{ flex: 1, minWidth: 220 }}>
      <strong>{nome} faz parte do plano {alvo ? NOMES_NIVEL[alvo.nivel] : "superior"}</strong>
      <p className="x-muted" style={{ marginTop: 4 }}>Seu plano atual é o {p.contratado?.nome ?? "Start"}.{alvo ? ` O ${alvo.nome} custa R$ ${Number(alvo.preco_mensal).toLocaleString("pt-BR")}/mês.` : ""}</p>
    </div>
    {navigate && <Button variant="primary" onClick={() => navigate("plano")}>Ver planos</Button>}
  </div>
  return compacto ? <div style={{ padding: "14px 0" }}>{corpo}</div> : <Card>{corpo}</Card>
}
