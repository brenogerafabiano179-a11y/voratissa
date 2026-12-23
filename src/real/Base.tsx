import { useEffect, useMemo, useState, type ReactNode } from "react"
import { Plus, Search, Trash2 } from "lucide-react"
import { Badge, Button, Card, EmptyState, Input, Modal, PageTitle, Select, Table, Toast } from "../components/ui"
import { useSessao } from "../lib/sessao"
import { db, mensagemErro, type Linha } from "../lib/dados"

/* ------------------------------------------------------------------ */
/* Aviso rápido no canto da tela                                        */

let avisar: (m: string) => void = () => {}
export const aviso = (m: string) => avisar(m)
export function Avisos() {
  const [msg, setMsg] = useState("")
  useEffect(() => {
    avisar = (m) => { setMsg(m); window.setTimeout(() => setMsg(""), 2800) }
    return () => { avisar = () => {} }
  }, [])
  return msg ? <Toast message={msg} /> : null
}

/* ------------------------------------------------------------------ */
/* Identidade do escritório para gravações                              */

export function useEscritorio() {
  const { perfil } = useSessao()
  return { escritorioId: perfil?.escritorio_id ?? "", usuarioId: perfil?.id ?? "", perfil: perfil?.perfil ?? "", escritorio: perfil?.escritorio ?? null, eu: perfil }
}

/* ------------------------------------------------------------------ */
/* Opções de listas que vêm do banco (clientes, processos, equipe...)   */

export type Referencia = "clientes" | "processos" | "usuarios" | "correspondentes" | "funil_etapas"
const consultas: Record<Referencia, { select: string; rotulo: (l: Linha) => string; ordem: string }> = {
  clientes: { select: "id, nome", rotulo: (l) => l.nome, ordem: "nome" },
  processos: { select: "id, numero_cnj, titulo, parte_contraria", rotulo: (l) => [l.numero_cnj || l.titulo || "Sem número", l.parte_contraria].filter(Boolean).join(" · "), ordem: "created_at" },
  usuarios: { select: "id, nome", rotulo: (l) => l.nome, ordem: "nome" },
  correspondentes: { select: "id, nome", rotulo: (l) => l.nome, ordem: "nome" },
  funil_etapas: { select: "id, nome, posicao", rotulo: (l) => l.nome, ordem: "posicao" },
}
export function useOpcoes(ref?: Referencia) {
  const [itens, setItens] = useState<{ valor: string; rotulo: string }[]>([])
  useEffect(() => {
    if (!ref) return
    const c = consultas[ref]
    db.from(ref).select(c.select).order(c.ordem, { ascending: ref !== "processos" }).limit(500).then(({ data }) => {
      setItens(((data as Linha[] | null) ?? []).map((l) => ({ valor: l.id, rotulo: c.rotulo(l) })))
    })
  }, [ref])
  return itens
}

/* ------------------------------------------------------------------ */
/* Formulário genérico                                                  */

export type Campo = {
  chave: string
  rotulo: string
  tipo?: "texto" | "numero" | "moeda" | "data" | "datahora" | "lista" | "area" | "ref" | "email" | "telefone" | "sim_nao"
  opcoes?: [string, string][]
  ref?: Referencia
  obrigatorio?: boolean
  largo?: boolean
  dica?: string
  padrao?: unknown
}

function paraInput(c: Campo, v: unknown) {
  if (v === null || v === undefined) return ""
  if (c.tipo === "datahora") {
    const d = new Date(String(v))
    return isNaN(d.getTime()) ? "" : new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
  }
  if (c.tipo === "data") return String(v).slice(0, 10)
  return String(v)
}
function paraBanco(c: Campo, v: string | boolean) {
  if (c.tipo === "sim_nao") return Boolean(v)
  const s = String(v ?? "").trim()
  if (s === "") return null
  if (c.tipo === "numero" || c.tipo === "moeda") {
    const n = Number(s.replace(/\./g, "").replace(",", "."))
    return isNaN(n) ? null : n
  }
  if (c.tipo === "datahora") return new Date(s).toISOString()
  return s
}

function CampoRef({ campo, valor, onChange }: { campo: Campo; valor: string; onChange: (v: string) => void }) {
  const opcoes = useOpcoes(campo.ref)
  return <Select label={campo.rotulo + (campo.obrigatorio ? " *" : "")} value={valor} onChange={onChange}>
    <option value="">{opcoes.length ? "Selecione" : "Nenhum cadastrado ainda"}</option>
    {opcoes.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}
  </Select>
}

export function Formulario({ titulo, campos, inicial, onSalvar, onExcluir, onFechar, textoSalvar = "Salvar", children }: {
  titulo: string
  campos: Campo[]
  inicial?: Linha | null
  onSalvar: (valores: Linha) => Promise<void>
  onExcluir?: () => Promise<void>
  onFechar: () => void
  textoSalvar?: string
  children?: ReactNode
}) {
  const [valores, setValores] = useState<Record<string, string | boolean>>(() => {
    const v: Record<string, string | boolean> = {}
    for (const c of campos) {
      const bruto = inicial?.[c.chave] ?? c.padrao
      v[c.chave] = c.tipo === "sim_nao" ? Boolean(bruto) : paraInput(c, bruto)
    }
    return v
  })
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState("")
  const [confirmar, setConfirmar] = useState(false)
  const mudar = (k: string, v: string | boolean) => setValores((a) => ({ ...a, [k]: v }))

  const salvar = async () => {
    const falta = campos.find((c) => c.obrigatorio && String(valores[c.chave] ?? "").trim() === "")
    if (falta) { setErro(`Preencha: ${falta.rotulo}.`); return }
    setSalvando(true); setErro("")
    try {
      const saida: Linha = {}
      for (const c of campos) saida[c.chave] = paraBanco(c, valores[c.chave])
      await onSalvar(saida)
      onFechar()
    } catch (e) {
      setErro(mensagemErro(e))
    } finally {
      setSalvando(false)
    }
  }
  const excluir = async () => {
    if (!onExcluir) return
    if (!confirmar) { setConfirmar(true); return }
    setSalvando(true); setErro("")
    try { await onExcluir(); onFechar() } catch (e) { setErro(mensagemErro(e)) } finally { setSalvando(false) }
  }

  return <Modal title={titulo} onClose={onFechar} wide={campos.length > 6}>
    <div className="modal-body">
      <div className="form-grid">
        {campos.map((c) => {
          const rotulo = c.rotulo + (c.obrigatorio ? " *" : "")
          const v = valores[c.chave]
          const estilo = c.largo || c.tipo === "area" ? { gridColumn: "1 / -1" } : undefined
          let campo: ReactNode
          if (c.tipo === "ref") campo = <CampoRef campo={c} valor={String(v)} onChange={(x) => mudar(c.chave, x)} />
          else if (c.tipo === "lista") campo = <Select label={rotulo} value={String(v)} onChange={(x) => mudar(c.chave, x)}><option value="">Selecione</option>{c.opcoes?.map(([val, rot]) => <option key={val} value={val}>{rot}</option>)}</Select>
          else if (c.tipo === "area") campo = <label className="field"><span>{rotulo}</span><textarea rows={4} value={String(v)} onChange={(e) => mudar(c.chave, e.target.value)} /></label>
          else if (c.tipo === "sim_nao") campo = <label className="check-label"><input type="checkbox" checked={Boolean(v)} onChange={(e) => mudar(c.chave, e.target.checked)} /> {c.rotulo}</label>
          else campo = <Input label={rotulo} value={String(v)} onChange={(e) => mudar(c.chave, e.target.value)}
            type={c.tipo === "data" ? "date" : c.tipo === "datahora" ? "datetime-local" : c.tipo === "email" ? "email" : c.tipo === "telefone" ? "tel" : "text"}
            inputMode={c.tipo === "numero" || c.tipo === "moeda" ? "decimal" : undefined} placeholder={c.tipo === "moeda" ? "0,00" : c.dica} />
          return <div key={c.chave} style={estilo}>{campo}</div>
        })}
      </div>
      {children}
      {confirmar && <p className="auth-erro" style={{ marginTop: 14 }}>A exclusão não pode ser desfeita. Clique em “Confirmar exclusão” para apagar.</p>}
      {erro && <p className="auth-erro" style={{ marginTop: 14 }}>{erro}</p>}
    </div>
    <div className="modal-actions">
      {onExcluir ? <Button variant="danger" icon={<Trash2 size={16} />} onClick={excluir} disabled={salvando}>{confirmar ? "Confirmar exclusão" : "Excluir"}</Button> : <span />}
      <div style={{ display: "flex", gap: 10 }}><Button onClick={onFechar}>Cancelar</Button><Button variant="primary" onClick={salvar} disabled={salvando}>{salvando ? "Salvando..." : textoSalvar}</Button></div>
    </div>
  </Modal>
}

/* ------------------------------------------------------------------ */
/* Gravação: inclui o escritório e quem criou                          */

export function useGravar(tabela: string, extras?: (v: Linha) => Linha) {
  const { escritorioId, usuarioId } = useEscritorio()
  return {
    criar: async (v: Linha) => {
      const { error } = await db.from(tabela).insert({ ...v, ...(extras?.(v) ?? {}), escritorio_id: escritorioId })
      if (error) throw error
      void usuarioId
    },
    atualizar: async (id: string, v: Linha) => {
      const { error } = await db.from(tabela).update({ ...v, ...(extras?.(v) ?? {}) }).eq("id", id)
      if (error) throw error
    },
    excluir: async (id: string) => {
      const { error } = await db.from(tabela).delete().eq("id", id)
      if (error) throw error
    },
  }
}

/* ------------------------------------------------------------------ */
/* Página de lista genérica: busca, tabela, novo, editar e excluir      */

export type Coluna = { rotulo: string; render: (l: Linha) => ReactNode; busca?: (l: Linha) => string }

export function PaginaLista({ titulo, subtitulo, tabela, select = "*", ordem, filtro, colunas, campos, nomeItem, vazio, topo, acoes, aoAbrir, extrasGravar, filtrosRapidos, embutido = false, chaveRecarga, aoNovo }: {
  titulo: string
  subtitulo?: string
  tabela: string
  select?: string
  ordem?: { coluna: string; asc?: boolean }
  filtro?: (q: any) => any // eslint-disable-line @typescript-eslint/no-explicit-any
  colunas: Coluna[]
  campos: Campo[]
  nomeItem: string
  vazio: { titulo: string; texto: string }
  topo?: (linhas: Linha[]) => ReactNode
  acoes?: ReactNode
  /** Ao clicar na linha. Devolva false para abrir o formulário de edição. */
  aoAbrir?: (l: Linha) => void | boolean
  extrasGravar?: (v: Linha) => Linha
  filtrosRapidos?: { rotulo: string; teste: (l: Linha) => boolean }[]
  /** Dentro de outra tela (ex.: aba do processo): sem título de página. */
  embutido?: boolean
  chaveRecarga?: unknown
  aoNovo?: () => void
}) {
  const [linhas, setLinhas] = useState<Linha[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")
  const [termo, setTermo] = useState("")
  const [filtroAtivo, setFiltroAtivo] = useState(0)
  const [editando, setEditandoBruto] = useState<Linha | null | undefined>(undefined)
  const setEditando = (v: Linha | null | undefined) => { if (v === null && aoNovo) aoNovo(); else setEditandoBruto(v) }
  const gravar = useGravar(tabela, extrasGravar)

  const carregar = async () => {
    setCarregando(true)
    let q = db.from(tabela).select(select).order(ordem?.coluna ?? "created_at", { ascending: ordem?.asc ?? false })
    if (filtro) q = filtro(q)
    const { data, error } = await q.limit(1000)
    setErro(error ? mensagemErro(error) : "")
    setLinhas((data as Linha[] | null) ?? [])
    setCarregando(false)
  }
  useEffect(() => { carregar() }, [tabela, select, chaveRecarga]) // eslint-disable-line react-hooks/exhaustive-deps

  const visiveis = useMemo(() => {
    const t = termo.trim().toLowerCase()
    const f = filtrosRapidos?.[filtroAtivo]
    return linhas.filter((l) => (!f || f.teste(l)) && (!t || colunas.some((c) => (c.busca?.(l) ?? String(c.render(l) ?? "")).toLowerCase().includes(t))))
  }, [linhas, termo, filtroAtivo, filtrosRapidos, colunas])

  const botoes = <div style={{ display: "flex", gap: 10 }}>{acoes}<Button variant="primary" icon={<Plus size={18} />} onClick={() => setEditando(null)}>Novo {nomeItem}</Button></div>
  return <div className={embutido ? "" : "page"}>
    {embutido ? <div className="section-heading"><h2>{titulo}</h2>{botoes}</div> : <PageTitle title={titulo} subtitle={subtitulo} action={botoes} />}
    {topo?.(linhas)}
    <Card>
      <div className="toolbar" style={{ flexWrap: "wrap", alignItems: "center" }}>
        <label className="search-field" style={{ flex: 1, minWidth: 220, display: "flex", alignItems: "center", gap: 8 }}><Search size={17} /><input value={termo} onChange={(e) => setTermo(e.target.value)} placeholder={`Buscar ${nomeItem}...`} style={{ border: 0, outline: 0, background: "transparent", width: "100%" }} /></label>
        {filtrosRapidos?.map((f, i) => <button key={f.rotulo} className={`btn ${filtroAtivo === i ? "btn-primary" : "btn-secondary"}`} onClick={() => setFiltroAtivo(i)}>{f.rotulo} <Badge tone="neutral">{linhas.filter(f.teste).length}</Badge></button>)}
      </div>
      {erro && <p className="auth-erro">{erro}</p>}
      {carregando ? <Carregando /> : visiveis.length === 0
        ? <EmptyState title={linhas.length ? "Nada encontrado" : vazio.titulo} text={linhas.length ? "Tente outro termo de busca ou filtro." : vazio.texto} action={linhas.length ? undefined : <Button variant="primary" icon={<Plus size={17} />} onClick={() => setEditando(null)}>Adicionar {nomeItem}</Button>} />
        : <Table headers={colunas.map((c) => c.rotulo)} rows={visiveis.map((l) => colunas.map((c) => c.render(l)))} onRow={(i) => { if (!aoAbrir || aoAbrir(visiveis[i]) === false) setEditando(visiveis[i]) }} />}
    </Card>
    {editando !== undefined && <Formulario
      titulo={editando ? `Editar ${nomeItem}` : `Novo ${nomeItem}`}
      campos={campos}
      inicial={editando}
      onFechar={() => setEditando(undefined)}
      onSalvar={async (v) => { if (editando) await gravar.atualizar(editando.id, v); else await gravar.criar(v); aviso(editando ? "Alterações salvas" : `${nomeItem[0].toUpperCase() + nomeItem.slice(1)} cadastrado`); await carregar() }}
      onExcluir={editando ? async () => { await gravar.excluir(editando.id); aviso("Registro excluído"); await carregar() } : undefined}
    />}
  </div>
}

export function Carregando() {
  return <div className="skeleton-stack" style={{ padding: 20, display: "grid", gap: 10 }}>{[0, 1, 2].map((i) => <div key={i} style={{ height: 18, borderRadius: 6, background: "var(--border)", opacity: 0.5 }} />)}</div>
}

/** Indicador numérico no estilo dos cards do protótipo. */
export function Kpi({ rotulo, valor, nota, tom = "info", onClick }: { rotulo: string; valor: ReactNode; nota?: string; tom?: string; onClick?: () => void }) {
  return <Card className="kpi-card" onClick={onClick}><span>{rotulo}</span><strong>{valor}</strong>{nota && <small>{nota}</small>}<i className={tom} style={{ display: "none" }} /></Card>
}

/** Recurso que depende de uma integração ainda não ligada: explica sem mostrar dados falsos. */
export function EmAtivacao({ titulo, texto, acao }: { titulo: string; texto: string; acao?: ReactNode }) {
  return <Card><EmptyState title={titulo} text={texto} action={acao ?? <Badge tone="gold">Em ativação</Badge>} /></Card>
}

export const rotulos = {
  statusProcesso: [["ativo", "Ativo"], ["suspenso", "Suspenso"], ["arquivado", "Arquivado"], ["encerrado", "Encerrado"]] as [string, string][],
  resultado: [["procedente", "Procedente (ganho)"], ["parcialmente_procedente", "Parcialmente procedente"], ["acordo", "Acordo"], ["improcedente", "Improcedente (perdido)"], ["extinto", "Extinto sem julgamento"], ["outro", "Outro"]] as [string, string][],
  tipoProcesso: [["judicial", "Judicial"], ["administrativo", "Administrativo"], ["consultivo", "Consultivo"]] as [string, string][],
  polo: [["ativo", "Autor (polo ativo)"], ["passivo", "Réu (polo passivo)"], ["terceiro", "Terceiro"], ["interessado", "Interessado"]] as [string, string][],
  risco: [["provavel", "Provável"], ["possivel", "Possível"], ["remoto", "Remoto"]] as [string, string][],
  areas: [["Cível", "Cível"], ["Trabalhista", "Trabalhista"], ["Previdenciário", "Previdenciário"], ["Tributário", "Tributário"], ["Família", "Família"], ["Consumidor", "Consumidor"], ["Criminal", "Criminal"], ["Empresarial", "Empresarial"], ["Administrativo", "Administrativo"], ["Outra", "Outra"]] as [string, string][],
  ufs: "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ").map((u) => [u, u]) as [string, string][],
  perfil: { socio: "Sócio(a)", advogado: "Advogado(a)", estagiario: "Estagiário(a)", financeiro: "Financeiro", correspondente: "Correspondente" } as Record<string, string>,
}
export const rotuloDe = (lista: [string, string][], v: unknown) => lista.find(([k]) => k === v)?.[1] ?? (v ? String(v) : "—")
