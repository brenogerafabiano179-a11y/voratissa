import { useMemo, useState } from "react"
import { Card, PageTitle, SectionHeading, Select, Table } from "../components/ui"
import { db, moeda, useConsulta, type Linha } from "../lib/dados"
import { ComRecurso } from "../lib/plano"
import { Carregando, rotulos } from "./Base"

const GANHO = new Set(["procedente"])
const PARCIAL = new Set(["parcialmente_procedente"])
const ACORDO = new Set(["acordo"])
const PERDA = new Set(["improcedente"])
const nomeArea = (a?: string) => rotulos.areas.find(([v]) => v === a)?.[1] ?? (a || "Não informada")
const pct = (n: number, t: number) => (t ? `${Math.round((n / t) * 100)}%` : "—")
const dias = (p: Linha) => {
  const ini = p.data_distribuicao ?? String(p.created_at).slice(0, 10)
  if (!p.encerrado_em || !ini) return null
  const d = (new Date(p.encerrado_em).getTime() - new Date(ini).getTime()) / 864e5
  return d >= 0 ? d : null
}
const meses = (d: number | null) => (d == null ? "—" : d < 60 ? `${Math.round(d)} dias` : `${(d / 30.4).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} meses`)
const media = (ns: number[]) => (ns.length ? ns.reduce((a, b) => a + b, 0) / ns.length : null)

type Grupo = { nome: string; total: number; decididos: number; ganho: number; parcial: number; acordo: number; perda: number; tempos: number[]; valor: number }

function agrupar(processos: Linha[], chave: (p: Linha) => string): Grupo[] {
  const m = new Map<string, Grupo>()
  for (const p of processos) {
    const k = chave(p) || "Não informado"
    const g = m.get(k) ?? { nome: k, total: 0, decididos: 0, ganho: 0, parcial: 0, acordo: 0, perda: 0, tempos: [], valor: 0 }
    g.total++
    g.valor += Number(p.valor_causa ?? 0)
    if (p.resultado) {
      g.decididos++
      if (GANHO.has(p.resultado)) g.ganho++
      if (PARCIAL.has(p.resultado)) g.parcial++
      if (ACORDO.has(p.resultado)) g.acordo++
      if (PERDA.has(p.resultado)) g.perda++
    }
    const d = dias(p); if (d != null) g.tempos.push(d)
    m.set(k, g)
  }
  return [...m.values()].sort((a, b) => b.decididos - a.decididos || b.total - a.total)
}

function TabelaGrupos({ grupos, rotulo }: { grupos: Grupo[]; rotulo: string }) {
  if (!grupos.length) return <p className="x-muted">Sem processos ainda.</p>
  return <Table headers={[rotulo, "Processos", "Com resultado", "Êxito", "Parcial", "Acordo", "Perda", "Tempo médio"]} rows={grupos.slice(0, 15).map((g) => [
    <span key="n"><strong>{g.nome}</strong>{g.decididos > 0 && g.decididos < 5 && <><br /><small className="x-muted">amostra pequena</small></>}</span>,
    g.total, g.decididos, pct(g.ganho, g.decididos), pct(g.parcial, g.decididos), pct(g.acordo, g.decididos), pct(g.perda, g.decididos), meses(media(g.tempos)),
  ])} />
}

export function Jurimetria({ navigate }: { navigate: (r: string) => void }) {
  return <div className="page">
    <PageTitle title="Jurimetria" subtitle="Resultados, tempos e tendências calculados com os processos do próprio escritório" />
    <ComRecurso recurso="jurimetria" navigate={navigate}><JurimetriaLiberada /></ComRecurso>
  </div>
}

function JurimetriaLiberada() {
  const [area, setArea] = useState("")
  const r = useConsulta<Linha[]>(() => db.from("processos").select("id, area, classe, titulo, vara, comarca, uf, tribunal, status, resultado, valor_causa, data_distribuicao, encerrado_em, created_at, responsavel:usuarios!processos_responsavel_id_fkey(nome)").eq("tipo", "judicial").limit(10000), [])
  const todos = r.dados ?? []
  const lista = useMemo(() => (area ? todos.filter((p) => p.area === area) : todos), [todos, area])
  if (r.carregando) return <Carregando />

  const decididos = lista.filter((p) => p.resultado)
  const ganho = decididos.filter((p) => GANHO.has(p.resultado)).length
  const parcial = decididos.filter((p) => PARCIAL.has(p.resultado)).length
  const acordo = decididos.filter((p) => ACORDO.has(p.resultado)).length
  const tempos = lista.map(dias).filter((d): d is number => d != null)
  const ativos = lista.filter((p) => p.status === "ativo")
  const emCausa = ativos.reduce((s, p) => s + Number(p.valor_causa ?? 0), 0)
  const areas = [...new Set(todos.map((p) => p.area).filter(Boolean))] as string[]

  return <div style={{ display: "grid", gap: 16 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 12, flexWrap: "wrap" }}>
      <p className="x-muted" style={{ maxWidth: 680 }}>Os números saem dos processos cadastrados. Para cada processo encerrado, preencha o <strong>resultado</strong> na ficha: é ele que alimenta as taxas de êxito. A data de encerramento é preenchida sozinha ao encerrar ou arquivar.</p>
      <div style={{ minWidth: 220 }}><Select label="Área" value={area} onChange={setArea}><option value="">Todas as áreas</option>{areas.map((a) => <option key={a} value={a}>{nomeArea(a)}</option>)}</Select></div>
    </div>

    <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
      <Card className="kpi-card"><span>Taxa de êxito</span><strong>{pct(ganho + parcial, decididos.length)}</strong><small>{pct(ganho, decididos.length)} total e {pct(parcial, decididos.length)} parcial · {decididos.length} com resultado</small></Card>
      <Card className="kpi-card"><span>Acordos</span><strong>{pct(acordo, decididos.length)}</strong><small>dos processos com resultado</small></Card>
      <Card className="kpi-card"><span>Tempo médio até o fim</span><strong>{meses(media(tempos))}</strong><small>{tempos.length} processo(s) encerrado(s) com datas</small></Card>
      <Card className="kpi-card"><span>Valor em discussão</span><strong>{moeda(emCausa)}</strong><small>soma do valor da causa de {ativos.length} ativo(s)</small></Card>
    </div>

    {decididos.length === 0 && <Card><p className="x-muted">Ainda não há processos com resultado registrado. Quando houver decisão, abra o processo, clique em editar e escolha o resultado. Os gráficos e tabelas abaixo se preenchem sozinhos.</p></Card>}

    {!area && <Card><SectionHeading title="Por área do direito" /><TabelaGrupos rotulo="Área" grupos={agrupar(lista, (p) => nomeArea(p.area))} /></Card>}
    <Card><SectionHeading title="Por tipo de ação" /><TabelaGrupos rotulo="Classe / tipo" grupos={agrupar(lista, (p) => p.classe || p.titulo)} /></Card>
    <Card><SectionHeading title="Por vara e comarca" /><TabelaGrupos rotulo="Vara / comarca" grupos={agrupar(lista, (p) => [p.vara, p.comarca && `${p.comarca}${p.uf ? `/${p.uf}` : ""}`].filter(Boolean).join(" · "))} /></Card>
    <Card><SectionHeading title="Por advogado responsável" /><TabelaGrupos rotulo="Responsável" grupos={agrupar(lista, (p) => p.responsavel?.nome)} /></Card>
    <p className="x-muted" style={{ fontSize: 12.5 }}>Êxito = procedente; parcial = parcialmente procedente; perda = improcedente. Extintos e "outro" contam em "Com resultado", mas não entram em nenhuma das colunas. Tempo médio = da distribuição (ou do cadastro) até o encerramento. Grupos com menos de 5 resultados aparecem como amostra pequena.</p>
  </div>
}
