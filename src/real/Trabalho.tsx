import { EnviarAssinatura } from "./Assinaturas"
import { useEffect, useMemo, useState } from "react"
import { ArrowLeft, CalendarClock, CheckCircle2, ChevronRight, Circle, CircleDollarSign, Clock3, FileWarning, Lock, Pencil, Plus, Scale, UsersRound } from "lucide-react"
import { Avatar, Badge, Button, Card, EmptyState, PageTitle, SectionHeading, Table, Tabs } from "../components/ui"
import { useIdentidade } from "../lib/sessao"
import { data, dataHora, db, diasAte, formatarCnj, hora, iniciais, mensagemErro, moeda, moedaCurta, somenteDigitos, tempoRelativo, useConsulta, type Linha } from "../lib/dados"
import { aviso, Carregando, Formulario, PaginaLista, rotuloDe, rotulos, useEscritorio, useGravar, type Campo } from "./Base"
import { usePlano } from "../lib/plano"
import { abrirParaImprimir, GerarDocumento } from "./Pecas"

const saudacao = () => { const h = new Date().getHours(); return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite" }
const hojeExtenso = () => { const t = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }); return t.charAt(0).toUpperCase() + t.slice(1) }
const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]

/* ================================================================== */
/* INÍCIO                                                               */

export function Inicio({ navigate }: { navigate: (r: string) => void }) {
  const eu = useIdentidade()
  const painel = useConsulta<Linha>(() => db.rpc("painel_inicio"), [])
  const contagens = useConsulta<Linha>(async () => {
    const conta = async (t: string) => (await db.from(t).select("id", { count: "exact", head: true })).count ?? 0
    const [clientes, processos, usuarios, convites] = await Promise.all([conta("clientes"), conta("processos"), conta("usuarios"), conta("convites")])
    return { data: { clientes, processos, equipe: usuarios + convites }, error: null }
  }, [])
  const atividade = useConsulta<Linha[]>(() => db.from("audit_logs").select("id, acao, entidade, metadados, created_at").order("created_at", { ascending: false }).limit(6), [])
  const p = painel.dados ?? {}
  const c = contagens.dados ?? {}
  const passos = [
    ["Dados do escritório", Boolean(eu.cidade), "configuracoes"],
    ["Cadastrar o primeiro cliente", (c.clientes ?? 0) > 0, "clientes"],
    ["Cadastrar o primeiro processo", (c.processos ?? 0) > 0, "processos"],
    ["Convidar a equipe", (c.equipe ?? 0) > 1, "equipe"],
  ] as const
  const feitos = passos.filter((x) => x[1]).length
  const receita = (p.receita_6_meses ?? []) as { mes: string; valor: number }[]
  const maxReceita = Math.max(1, ...receita.map((r) => Number(r.valor)))
  const totalReceita = receita.reduce((s, r) => s + Number(r.valor || 0), 0)
  const agenda = (p.agenda_hoje ?? []) as Linha[]
  const kpis = [
    ["Prazos fatais", p.prazos_fatais_7_dias ?? 0, p.prazos_vencidos ? `${p.prazos_vencidos} vencido(s)` : "Próximos 7 dias", "danger", FileWarning, "agenda"],
    ["Publicações não lidas", p.publicacoes_nao_lidas ?? 0, `${p.publicacoes_urgentes ?? 0} urgente(s)`, "warning", Scale, "publicacoes"],
    ["Audiências", p.audiencias_semana ?? 0, "Próximos 7 dias", "info", UsersRound, "audiencias"],
    ["Recebido no mês", moedaCurta(p.recebido_mes), `${p.processos_ativos ?? 0} processo(s) ativo(s)`, "success", CircleDollarSign, "financeiro"],
    ["Honorários em atraso", moedaCurta(p.honorarios_em_atraso), `${p.cobrancas_em_atraso ?? 0} cobrança(s)`, "warning", Clock3, "financeiro"],
  ] as const
  return <div className="page">
    <PageTitle title={`${saudacao()}, ${eu.primeiroNome}`} subtitle={hojeExtenso() + (eu.cidade ? ` · ${eu.cidade}` : "")} action={<Button onClick={() => navigate("agenda")}>Ver agenda completa <ChevronRight size={17} /></Button>} />
    {feitos < passos.length && <Card className="x-onboarding">
      <div className="x-onboarding-head"><div><span className="x-eyebrow">Primeiros passos</span><h2>Seu escritório está {Math.round((feitos / passos.length) * 100)}% configurado</h2><p className="x-muted">Complete os passos para começar a usar o DireitoGest no dia a dia.</p></div></div>
      <div className="x-check-list">{passos.map(([t, ok, rota]) => <button key={t} className={`x-check ${ok ? "done" : ""}`} onClick={() => navigate(rota)}>{ok ? <CheckCircle2 size={17} /> : <Circle size={17} />}<span>{t}</span>{!ok && <ChevronRight size={15} />}</button>)}</div>
    </Card>}
    <div className="kpi-grid">{kpis.map(([label, value, note, tone, Icon, rota]) => <Card key={label} className="kpi-card" onClick={() => navigate(rota)}><div className={`kpi-icon ${tone}`}><Icon size={20} /></div><span>{label}</span><strong>{painel.carregando ? "…" : value}</strong><small>{note}</small></Card>)}</div>
    <div className="dashboard-grid">
      <Card className="today-card"><SectionHeading title="Agenda de hoje" action={<Badge tone="info">{agenda.length} compromisso(s)</Badge>} />
        {agenda.length === 0 ? <EmptyState title="Nada marcado para hoje" text="Prazos, audiências e reuniões do dia aparecem aqui." action={<Button onClick={() => navigate("agenda")}><Plus size={16} />Adicionar compromisso</Button>} />
          : <div className="timeline">{agenda.map((a) => <button key={a.id} onClick={() => navigate("agenda")}><time>{hora(a.inicio)}</time><i className={a.tipo === "prazo" ? "danger" : a.tipo === "audiencia" ? "info" : "gold"} /><div><strong>{a.titulo}</strong><span>{a.tipo === "prazo" ? "Prazo" : String(a.tipo)}</span></div><Badge tone={a.tipo === "prazo" ? "danger" : "neutral"}>{a.tipo === "prazo" ? "Vence hoje" : a.status}</Badge></button>)}</div>}
      </Card>
      <Card className="revenue-card"><SectionHeading title="Receita nos últimos 6 meses" action={<Button variant="ghost" onClick={() => navigate("financeiro")}>Ver financeiro</Button>} />
        <div className="chart-summary"><div><span>Receita recebida</span><strong>{moeda(totalReceita)}</strong></div></div>
        <div className="bar-chart">{receita.map((r) => <div key={r.mes} title={moeda(r.valor)}><span style={{ height: `${Math.max(3, (Number(r.valor) / maxReceita) * 100)}%`, opacity: Number(r.valor) ? 1 : 0.25 }} /><small>{meses[Number(r.mes.slice(5, 7)) - 1]}</small></div>)}</div>
      </Card>
      <Card><SectionHeading title="Movimentações recentes" />
        {(atividade.dados ?? []).length === 0 ? <EmptyState title="Sem movimentações ainda" text="O que a equipe fizer no sistema aparece aqui." />
          : <div className="activity-list">{(atividade.dados ?? []).map((a) => <button key={a.id}><i className="info" /><div><strong>{descreverAcao(a)}</strong><span>{a.metadados?.nome ?? a.metadados?.titulo ?? a.metadados?.numero_cnj ?? ""}</span></div><small>{tempoRelativo(a.created_at)}</small></button>)}</div>}
      </Card>
      <Card className="ai-summary-card"><div className="ai-summary-title"><CalendarClock size={20} /><span>Resumo do escritório</span></div><h3>{p.processos_ativos ?? 0} processo(s) ativo(s)</h3><p>{(p.prazos_vencidos ?? 0) > 0 ? `Atenção: há ${p.prazos_vencidos} prazo(s) vencido(s) sem conclusão.` : "Nenhum prazo vencido. Bom trabalho."} {(p.cobrancas_em_atraso ?? 0) > 0 ? `${p.cobrancas_em_atraso} cobrança(s) em atraso.` : ""}</p><Button onClick={() => navigate("relatorios")}>Ver relatórios</Button></Card>
    </div>
  </div>
}

export function descreverAcao(a: Linha) {
  const ent: Record<string, string> = { processos: "Processo", clientes: "Cliente", lancamentos: "Lançamento", documentos: "Documento", usuarios: "Usuário", prazos: "Prazo", processo_membros: "Equipe do processo", processo: "Processo", convites: "Convite" }
  const ac: Record<string, string> = { insert: "cadastrado", update: "atualizado", delete: "removido", acesso: "acessado", convite: "enviado" }
  const [tab, op] = String(a.acao ?? "").toLowerCase().split(".")
  const e = ent[a.entidade ?? tab] ?? ent[tab] ?? a.entidade ?? tab
  return `${e} ${ac[op ?? tab] ?? op ?? ""}`.trim()
}

/* ================================================================== */
/* PROCESSOS                                                            */

export const camposProcesso: Campo[] = [
  { chave: "tipo", rotulo: "Tipo", tipo: "lista", opcoes: rotulos.tipoProcesso, padrao: "judicial" },
  { chave: "numero_cnj", rotulo: "Número do processo (CNJ)", dica: "0000000-00.0000.0.00.0000" },
  { chave: "titulo", rotulo: "Título ou ação", dica: "Ex.: Ação de indenização" },
  { chave: "cliente_id", rotulo: "Cliente", tipo: "ref", ref: "clientes" },
  { chave: "polo_cliente", rotulo: "Posição do cliente", tipo: "lista", opcoes: rotulos.polo, padrao: "ativo" },
  { chave: "parte_contraria", rotulo: "Parte contrária" },
  { chave: "area", rotulo: "Área", tipo: "lista", opcoes: rotulos.areas },
  { chave: "fase", rotulo: "Fase", dica: "Ex.: Conhecimento, Recurso, Execução" },
  { chave: "tribunal", rotulo: "Tribunal", dica: "Ex.: TJES, TRT17, TRF2" },
  { chave: "vara", rotulo: "Vara / órgão" },
  { chave: "comarca", rotulo: "Comarca" },
  { chave: "uf", rotulo: "UF", tipo: "lista", opcoes: rotulos.ufs },
  { chave: "valor_causa", rotulo: "Valor da causa", tipo: "moeda" },
  { chave: "data_distribuicao", rotulo: "Data de distribuição", tipo: "data" },
  { chave: "responsavel_id", rotulo: "Responsável", tipo: "ref", ref: "usuarios" },
  { chave: "risco", rotulo: "Risco", tipo: "lista", opcoes: rotulos.risco },
  { chave: "status", rotulo: "Situação", tipo: "lista", opcoes: rotulos.statusProcesso, padrao: "ativo" },
  { chave: "resultado", rotulo: "Resultado (quando houver decisão)", tipo: "lista", opcoes: rotulos.resultado },
  { chave: "encerrado_em", rotulo: "Data de encerramento", tipo: "data", dica: "Preenchida sozinha ao encerrar ou arquivar" },
  { chave: "sigiloso", rotulo: "Processo sigiloso (só a equipe vinculada vê)", tipo: "sim_nao" },
]

const tomStatus = (s: string) => (s === "ativo" ? "success" : s === "suspenso" ? "warning" : "neutral") as "success" | "warning" | "neutral"
const SELECT_PROCESSO = "*, cliente:clientes(id, nome), responsavel:usuarios!processos_responsavel_id_fkey(nome)"

async function salvarProcesso(v: Linha, escritorioId: string, usuarioId: string, id?: string) {
  const dados: Linha = { ...v, numero_cnj: v.numero_cnj ? formatarCnj(String(v.numero_cnj)) : null }
  if (!dados.numero_cnj && !dados.titulo) throw new Error("Informe o número do processo ou um título.")
  if (id) {
    const { error } = await db.from("processos").update(dados).eq("id", id)
    if (error) throw error
    return id
  }
  const { data: novo, error } = await db.from("processos").insert({ ...dados, escritorio_id: escritorioId, responsavel_id: dados.responsavel_id ?? usuarioId }).select("id").single()
  if (error) throw error
  await db.from("processo_membros").insert({ processo_id: novo.id, usuario_id: usuarioId, escritorio_id: escritorioId, papel: "equipe" })
  return novo.id as string
}

const camposDoPlano = (temSigilo: boolean) => temSigilo ? camposProcesso : camposProcesso.filter((c) => c.chave !== "sigiloso")

export function Processos({ navigate, abrirNovo = false }: { navigate: (r: string) => void; abrirNovo?: boolean }) {
  const { escritorioId, usuarioId } = useEscritorio()
  const camposProc = camposDoPlano(usePlano().tem("sigilo"))
  const [novo, setNovo] = useState(abrirNovo)
  const [conflitos, setConflitos] = useState<Linha[]>([])
  return <>
    <PaginaLista titulo="Processos" subtitulo="Todos os processos e casos do escritório" tabela="processos" select={SELECT_PROCESSO} nomeItem="processo"
      vazio={{ titulo: "Nenhum processo cadastrado", texto: "Cadastre o primeiro processo para acompanhar prazos, andamentos, documentos e honorários em um só lugar." }}
      aoNovo={() => setNovo(true)}
      colunas={[
        { rotulo: "Processo", render: (l) => <div><strong>{l.numero_cnj || l.titulo || "Sem número"}</strong>{l.sigiloso && <Lock size={13} style={{ marginLeft: 6 }} />}<br /><small className="x-muted">{l.titulo && l.numero_cnj ? l.titulo : rotuloDe(rotulos.tipoProcesso, l.tipo)}</small></div>, busca: (l) => `${l.numero_cnj} ${l.titulo} ${l.numero_digitos}` },
        { rotulo: "Cliente", render: (l) => l.cliente?.nome ?? "—", busca: (l) => l.cliente?.nome ?? "" },
        { rotulo: "Parte contrária", render: (l) => l.parte_contraria ?? "—" },
        { rotulo: "Área", render: (l) => l.area ?? "—" },
        { rotulo: "Responsável", render: (l) => l.responsavel?.nome ?? "—" },
        { rotulo: "Situação", render: (l) => <Badge tone={tomStatus(l.status)}>{rotuloDe(rotulos.statusProcesso, l.status)}</Badge>, busca: (l) => l.status },
      ]}
      filtrosRapidos={[{ rotulo: "Todos", teste: () => true }, { rotulo: "Ativos", teste: (l) => l.status === "ativo" }, { rotulo: "Suspensos", teste: (l) => l.status === "suspenso" }, { rotulo: "Encerrados", teste: (l) => l.status === "encerrado" || l.status === "arquivado" }]}
      campos={camposProc}
      aoAbrir={(l) => navigate(`processo/${l.id}`)}
      acoes={<Button onClick={() => navigate("importar")}>Importar planilha</Button>}
    />
    {novo && <Formulario titulo="Novo processo" campos={camposProc} onFechar={() => { setNovo(false); setConflitos([]) }}
      onSalvar={async (v) => {
        if (v.parte_contraria && conflitos.length === 0) {
          const { data: c } = await db.rpc("verificar_conflito", { p_nome: v.parte_contraria })
          if (c && (c as Linha[]).length) { setConflitos(c as Linha[]); throw new Error("Possível conflito de interesses encontrado. Confira abaixo e clique em salvar de novo para confirmar.") }
        }
        const id = await salvarProcesso(v, escritorioId, usuarioId)
        aviso("Processo cadastrado")
        navigate(`processo/${id}`)
      }}>
      {conflitos.length > 0 && <div className="compliance-note" style={{ marginTop: 14 }}><strong>Verificação de conflito</strong>{conflitos.map((c, i) => <p key={i}>{c.nome} aparece como {c.origem}{c.numero_cnj ? ` no processo ${c.numero_cnj}` : ""}{c.polo ? ` (${c.polo})` : ""}.</p>)}</div>}
    </Formulario>}
  </>
}

export function FichaProcesso({ id, navigate }: { id: string; navigate: (r: string) => void }) {
  const { escritorioId, usuarioId } = useEscritorio()
  const camposProc = camposDoPlano(usePlano().tem("sigilo"))
  const [aba, setAba] = useState("Resumo")
  const [gerar, setGerar] = useState(false)
  const [editar, setEditar] = useState(false)
  const proc = useConsulta<Linha>(() => db.from("processos").select(SELECT_PROCESSO).eq("id", id).maybeSingle(), [id])
  useEffect(() => { db.rpc("registrar_acesso_processo", { p_processo_id: id }).then(() => {}) }, [id])
  if (proc.carregando) return <div className="page"><Carregando /></div>
  const p = proc.dados
  if (!p) return <div className="page"><EmptyState title="Processo não encontrado" text="Ele pode ter sido removido ou você não tem acesso a ele (processo sigiloso)." action={<Button onClick={() => navigate("processos")}>Voltar aos processos</Button>} /></div>
  const filtroProc = (q: any) => q.eq("processo_id", id) // eslint-disable-line @typescript-eslint/no-explicit-any
  const extras = () => ({ processo_id: id })
  return <div className="page process-page">
    <button className="text-link" onClick={() => navigate("processos")} style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 12 }}><ArrowLeft size={16} />Processos</button>
    <Card className="process-header">
      <div><span className="process-number">{p.numero_cnj || "Sem número"}</span><h1 style={{ font: "600 24px Fraunces, serif"}}>{p.titulo || `${p.cliente?.nome ?? "Cliente"} × ${p.parte_contraria ?? "—"}`}</h1>
        <div className="process-tags"><Badge tone={tomStatus(p.status)}>{rotuloDe(rotulos.statusProcesso, p.status)}</Badge>{p.area && <Badge tone="neutral">{p.area}</Badge>}{p.fase && <Badge tone="info">{p.fase}</Badge>}{p.sigiloso && <Badge tone="gold"><Lock size={12} /> Sigiloso</Badge>}{p.risco && <Badge tone="warning">Risco {rotuloDe(rotulos.risco, p.risco)}</Badge>}</div>
      </div>
      <div style={{ display: "flex", gap: 8 }}><Button onClick={() => setGerar(true)}>Gerar documento</Button><Button icon={<Pencil size={16} />} onClick={() => setEditar(true)}>Editar dados</Button></div>
    </Card>
    <Tabs items={["Resumo", "Andamentos", "Prazos", "Tarefas", "Partes", "Documentos", "Comentários", "Financeiro"]} active={aba} onChange={setAba} />
    {aba === "Resumo" && <Card><div className="detail-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 16 }}>{[
      ["Cliente", p.cliente?.nome], ["Posição do cliente", rotuloDe(rotulos.polo, p.polo_cliente)], ["Parte contrária", p.parte_contraria], ["Tipo", rotuloDe(rotulos.tipoProcesso, p.tipo)],
      ["Tribunal", p.tribunal], ["Vara / órgão", p.vara], ["Comarca", [p.comarca, p.uf].filter(Boolean).join("/")], ["Valor da causa", p.valor_causa != null ? moeda(p.valor_causa) : null],
      ["Distribuição", p.data_distribuicao ? data(p.data_distribuicao) : null], ["Responsável", p.responsavel?.nome], ["Cadastrado em", dataHora(p.created_at)], ["Última movimentação", p.ultima_movimentacao_em ? dataHora(p.ultima_movimentacao_em) : null],
    ].map(([k, v]) => <div key={String(k)}><small className="x-muted">{k}</small><p><strong>{v || "—"}</strong></p></div>)}</div></Card>}
    {aba === "Andamentos" && <PaginaLista embutido titulo="Andamentos" tabela="andamentos" filtro={filtroProc} ordem={{ coluna: "data" }} nomeItem="andamento" extrasGravar={(v) => ({ ...extras(), fonte: v.fonte ?? "manual" })}
      vazio={{ titulo: "Nenhum andamento", texto: "Registre as movimentações do processo. Quando a captura automática dos tribunais for ativada, elas entram sozinhas." }}
      colunas={[{ rotulo: "Data", render: (l) => data(l.data) }, { rotulo: "Descrição", render: (l) => l.descricao }, { rotulo: "Origem", render: (l) => <Badge tone="neutral">{l.fonte ?? "manual"}</Badge> }]}
      campos={[{ chave: "data", rotulo: "Data", tipo: "datahora", obrigatorio: true, padrao: new Date().toISOString() }, { chave: "descricao", rotulo: "O que aconteceu", tipo: "area", obrigatorio: true }, { chave: "relevante", rotulo: "Movimentação relevante", tipo: "sim_nao" }]} />}
    {aba === "Prazos" && <ListaPrazos filtro={filtroProc} processoId={id} />}
    {aba === "Tarefas" && <ListaTarefasEmbutida filtro={filtroProc} extras={extras} />}
    {aba === "Partes" && <PaginaLista embutido titulo="Partes e envolvidos" tabela="processo_partes" filtro={filtroProc} nomeItem="parte" extrasGravar={() => extras()}
      vazio={{ titulo: "Nenhuma parte cadastrada", texto: "Cadastre autores, réus, peritos e testemunhas. Isso também alimenta a verificação de conflito de interesses." }}
      colunas={[{ rotulo: "Nome", render: (l) => l.nome }, { rotulo: "Documento", render: (l) => l.documento ?? "—" }, { rotulo: "Polo", render: (l) => l.polo }]}
      campos={[{ chave: "nome", rotulo: "Nome", obrigatorio: true }, { chave: "documento", rotulo: "CPF ou CNPJ" }, { chave: "polo", rotulo: "Polo", tipo: "lista", obrigatorio: true, opcoes: [["ativo", "Polo ativo"], ["passivo", "Polo passivo"], ["terceiro", "Terceiro"], ["interessado", "Interessado"], ["perito", "Perito"], ["testemunha", "Testemunha"], ["advogado_contrario", "Advogado da parte contrária"]] }, { chave: "e_cliente", rotulo: "É nosso cliente", tipo: "sim_nao" }]} />}
    {aba === "Documentos" && <ListaDocumentos filtro={filtroProc} extras={extras} embutido />}
    {aba === "Comentários" && <Comentarios processoId={id} escritorioId={escritorioId} usuarioId={usuarioId} />}
    {aba === "Financeiro" && <PaginaLista embutido titulo="Lançamentos do processo" tabela="lancamentos" filtro={filtroProc} ordem={{ coluna: "vencimento" }} nomeItem="lançamento" extrasGravar={(v) => ({ ...extras(), cliente_id: v.cliente_id ?? p.cliente_id })}
      vazio={{ titulo: "Nenhum lançamento", texto: "Honorários, custas e despesas deste processo aparecem aqui e no Financeiro." }}
      colunas={colunasLancamento} campos={camposLancamento} />}
    {gerar && <GerarDocumento processoId={id} clienteId={p.cliente_id ?? undefined} onFechar={() => setGerar(false)} />}
    {editar && <Formulario titulo="Editar processo" campos={camposProc} inicial={p} onFechar={() => setEditar(false)}
      onSalvar={async (v) => { await salvarProcesso(v, escritorioId, usuarioId, id); aviso("Processo atualizado"); await proc.recarregar() }}
      onExcluir={async () => { const { error } = await db.from("processos").delete().eq("id", id); if (error) throw error; aviso("Processo excluído"); navigate("processos") }} />}
  </div>
}

function Comentarios({ processoId, escritorioId, usuarioId }: { processoId: string; escritorioId: string; usuarioId: string }) {
  const lista = useConsulta<Linha[]>(() => db.from("comentarios").select("*, autor:usuarios(nome)").eq("entidade", "processo").eq("entidade_id", processoId).order("created_at"), [processoId])
  const [texto, setTexto] = useState("")
  const [erro, setErro] = useState("")
  const enviar = async () => {
    if (!texto.trim()) return
    const { error } = await db.from("comentarios").insert({ escritorio_id: escritorioId, entidade: "processo", entidade_id: processoId, processo_id: processoId, autor_id: usuarioId, texto: texto.trim() })
    if (error) { setErro(mensagemErro(error)); return }
    setTexto(""); setErro(""); await lista.recarregar()
  }
  return <Card><SectionHeading title="Comentários internos" />
    {(lista.dados ?? []).length === 0 && <p className="x-muted" style={{ marginBottom: 12 }}>Nenhum comentário ainda. Converse com a equipe sobre este processo aqui. O cliente não vê.</p>}
    <div className="x-comments">{(lista.dados ?? []).map((c) => <div key={c.id} className="x-person" style={{ display: "flex", gap: 10, marginBottom: 12 }}><Avatar initials={iniciais(c.autor?.nome)} small /><div><strong>{c.autor?.nome ?? "—"}</strong> <small className="x-muted">{tempoRelativo(c.created_at)}</small><p>{c.texto}</p></div></div>)}</div>
    <div className="message-input" style={{ display: "flex", gap: 8, marginTop: 10 }}><textarea rows={2} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escreva um comentário..." style={{ flex: 1 }} /><Button variant="primary" onClick={enviar}>Enviar</Button></div>
    {erro && <p className="auth-erro">{erro}</p>}
  </Card>
}

/* ================================================================== */
/* PRAZOS (usado na agenda e no processo)                               */

export const camposPrazo: Campo[] = [
  { chave: "titulo", rotulo: "O que precisa ser feito", obrigatorio: true, largo: true, dica: "Ex.: Contestação" },
  { chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos" },
  { chave: "tipo", rotulo: "Tipo", tipo: "lista", opcoes: [["fatal", "Fatal (processual)"], ["interno", "Interno"], ["administrativo", "Administrativo"]], padrao: "fatal" },
  { chave: "data_inicio", rotulo: "Data da intimação/publicação", tipo: "data" },
  { chave: "dias", rotulo: "Quantidade de dias", tipo: "numero" },
  { chave: "contagem", rotulo: "Contagem", tipo: "lista", opcoes: [["uteis", "Dias úteis (CPC)"], ["corridos", "Dias corridos"]], padrao: "uteis" },
  { chave: "dobro", rotulo: "Prazo em dobro (Fazenda, Defensoria, litisconsortes)", tipo: "sim_nao" },
  { chave: "data_fim", rotulo: "Ou informe o vencimento direto", tipo: "data" },
  { chave: "responsavel_id", rotulo: "Responsável", tipo: "ref", ref: "usuarios" },
  { chave: "fundamento", rotulo: "Fundamento", dica: "Ex.: art. 335 do CPC" },
]

function BadgePrazo({ l }: { l: Linha }) {
  if (l.status === "concluido") return <Badge tone="success">Concluído</Badge>
  if (l.status === "cancelado") return <Badge tone="neutral">Cancelado</Badge>
  const d = diasAte(l.data_fim)
  if (d === null) return <Badge tone="neutral">Sem data</Badge>
  if (d < 0) return <Badge tone="danger">Vencido há {-d} dia(s)</Badge>
  if (d === 0) return <Badge tone="danger">Vence hoje</Badge>
  return <Badge tone={d <= 3 ? "warning" : "info"}>Faltam {d} dia(s)</Badge>
}

export function ListaPrazos({ filtro, processoId, embutido = true }: { filtro?: (q: any) => any; processoId?: string; embutido?: boolean }) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { usuarioId } = useEscritorio()
  const [recarga, setRecarga] = useState(0)
  const campos = processoId ? camposPrazo.filter((c) => c.chave !== "processo_id") : camposPrazo
  return <>
    <PaginaLista embutido={embutido} titulo="Prazos" subtitulo="O vencimento é calculado sozinho: dias úteis, feriados e recesso forense (20/12 a 20/01)." tabela="prazos"
      select="*, processo:processos(numero_cnj, titulo), responsavel:usuarios!prazos_responsavel_id_fkey(nome)" ordem={{ coluna: "data_fim", asc: true }} filtro={filtro} nomeItem="prazo" chaveRecarga={recarga}
      extrasGravar={(v) => ({ ...(processoId ? { processo_id: processoId } : {}), calculado_automaticamente: Boolean(v.data_inicio && v.dias), criado_por: usuarioId, responsavel_id: v.responsavel_id ?? usuarioId })}
      vazio={{ titulo: "Nenhum prazo cadastrado", texto: "Informe a data da intimação e a quantidade de dias. O DireitoGest calcula o vencimento e avisa a equipe antes." }}
      filtrosRapidos={[{ rotulo: "Em aberto", teste: (l) => l.status === "aberto" }, { rotulo: "Concluídos", teste: (l) => l.status === "concluido" }, { rotulo: "Todos", teste: () => true }]}
      colunas={[
        { rotulo: "Prazo", render: (l) => <div><strong>{l.titulo}</strong>{!processoId && <><br /><small className="x-muted">{l.processo?.numero_cnj ?? l.processo?.titulo ?? "Sem processo"}</small></>}</div>, busca: (l) => `${l.titulo} ${l.processo?.numero_cnj ?? ""}` },
        { rotulo: "Vencimento", render: (l) => <div><strong>{data(l.data_fim)}</strong>{l.data_interna && <><br /><small className="x-muted">Interno: {data(l.data_interna)}</small></>}</div> },
        { rotulo: "Tipo", render: (l) => l.tipo === "fatal" ? <Badge tone="danger">Fatal</Badge> : <Badge tone="neutral">{l.tipo}</Badge> },
        { rotulo: "Responsável", render: (l) => l.responsavel?.nome ?? "—" },
        { rotulo: "Situação", render: (l) => <BadgePrazo l={l} /> },
        { rotulo: "", render: (l) => l.status === "aberto" ? <Button variant="ghost" onClick={async (e) => { e.stopPropagation(); const { error } = await db.from("prazos").update({ status: "concluido", concluido_em: new Date().toISOString(), concluido_por: usuarioId }).eq("id", l.id); aviso(error ? mensagemErro(error) : "Prazo concluído"); setRecarga((r) => r + 1) }}><CheckCircle2 size={16} />Concluir</Button> : null },
      ]}
      campos={campos} />
  </>
}

/* ================================================================== */
/* AGENDA                                                               */

export const camposEvento: Campo[] = [
  { chave: "titulo", rotulo: "Título", obrigatorio: true, largo: true },
  { chave: "tipo", rotulo: "Tipo", tipo: "lista", opcoes: [["compromisso", "Compromisso"], ["reuniao", "Reunião"], ["audiencia", "Audiência"], ["pericia", "Perícia"], ["diligencia", "Diligência"]], padrao: "compromisso" },
  { chave: "status", rotulo: "Situação", tipo: "lista", opcoes: [["confirmado", "Confirmado"], ["pendente", "Pendente"], ["realizado", "Realizado"], ["cancelado", "Cancelado"]], padrao: "confirmado" },
  { chave: "inicio", rotulo: "Início", tipo: "datahora", obrigatorio: true },
  { chave: "fim", rotulo: "Fim", tipo: "datahora" },
  { chave: "local", rotulo: "Local" },
  { chave: "link", rotulo: "Link da videochamada" },
  { chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos" },
  { chave: "cliente_id", rotulo: "Cliente", tipo: "ref", ref: "clientes" },
  { chave: "responsavel_id", rotulo: "Responsável", tipo: "ref", ref: "usuarios" },
  { chave: "descricao", rotulo: "Observações", tipo: "area" },
]

export function Agenda() {
  const [aba, setAba] = useState("Prazos")
  const { usuarioId } = useEscritorio()
  return <div className="page">
    <PageTitle title="Prazos e Agenda" subtitle="Prazos processuais com cálculo automático e todos os compromissos do escritório" />
    <Tabs items={["Prazos", "Compromissos"]} active={aba} onChange={setAba} />
    {aba === "Prazos" && <ListaPrazos />}
    {aba === "Compromissos" && <PaginaLista embutido titulo="Compromissos" tabela="eventos_agenda" select="*, processo:processos(numero_cnj), cliente:clientes(nome)" ordem={{ coluna: "inicio", asc: true }} nomeItem="compromisso"
      extrasGravar={(v) => ({ origem: "manual", responsavel_id: v.responsavel_id ?? usuarioId })}
      vazio={{ titulo: "Nenhum compromisso", texto: "Cadastre reuniões, perícias e compromissos. Eles aparecem também na tela de Início no dia." }}
      filtrosRapidos={[{ rotulo: "Próximos", teste: (l) => new Date(l.inicio).getTime() >= Date.now() - 86400000 && l.status !== "cancelado" }, { rotulo: "Todos", teste: () => true }]}
      colunas={[{ rotulo: "Quando", render: (l) => dataHora(l.inicio) }, { rotulo: "Compromisso", render: (l) => <div><strong>{l.titulo}</strong><br /><small className="x-muted">{l.local ?? l.link ?? ""}</small></div>, busca: (l) => l.titulo }, { rotulo: "Tipo", render: (l) => <Badge tone="info">{l.tipo}</Badge> }, { rotulo: "Vínculo", render: (l) => l.processo?.numero_cnj ?? l.cliente?.nome ?? "—" }, { rotulo: "Situação", render: (l) => l.status }]}
      campos={camposEvento} />}
  </div>
}

/* ================================================================== */
/* TAREFAS                                                              */

const colunasKanban = [["a_fazer", "A fazer"], ["em_andamento", "Em andamento"], ["revisao", "Em revisão"], ["concluida", "Concluída"]] as const
export const camposTarefa: Campo[] = [
  { chave: "titulo", rotulo: "Tarefa", obrigatorio: true, largo: true },
  { chave: "status", rotulo: "Etapa", tipo: "lista", opcoes: colunasKanban.map(([a, b]) => [a, b]) as [string, string][], padrao: "a_fazer" },
  { chave: "prioridade", rotulo: "Prioridade", tipo: "lista", opcoes: [["baixa", "Baixa"], ["media", "Média"], ["alta", "Alta"], ["urgente", "Urgente"]], padrao: "media" },
  { chave: "prazo", rotulo: "Entregar até", tipo: "data" },
  { chave: "responsavel_id", rotulo: "Responsável", tipo: "ref", ref: "usuarios" },
  { chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos" },
  { chave: "cliente_id", rotulo: "Cliente", tipo: "ref", ref: "clientes" },
  { chave: "descricao", rotulo: "Detalhes", tipo: "area" },
]
const tomPrioridade = (p: string) => (p === "urgente" ? "danger" : p === "alta" ? "warning" : p === "media" ? "info" : "neutral") as "danger" | "warning" | "info" | "neutral"

export function Tarefas() {
  const { usuarioId } = useEscritorio()
  const gravar = useGravar("tarefas", (v) => ({ criado_por: usuarioId, responsavel_id: v.responsavel_id ?? usuarioId, concluida_em: v.status === "concluida" ? new Date().toISOString() : null }))
  const lista = useConsulta<Linha[]>(() => db.from("tarefas").select("*, responsavel:usuarios!tarefas_responsavel_id_fkey(nome), processo:processos(numero_cnj, titulo)").neq("status", "cancelada").order("prazo", { ascending: true, nullsFirst: false }), [])
  const [editando, setEditando] = useState<Linha | null | undefined>(undefined)
  const [minhas, setMinhas] = useState(false)
  const tarefas = useMemo(() => (lista.dados ?? []).filter((t) => !minhas || t.responsavel_id === usuarioId), [lista.dados, minhas, usuarioId])
  const mover = async (t: Linha, status: string) => {
    const { error } = await db.from("tarefas").update({ status, concluida_em: status === "concluida" ? new Date().toISOString() : null }).eq("id", t.id)
    if (error) aviso(mensagemErro(error)); else await lista.recarregar()
  }
  return <div className="page">
    <PageTitle title="Tarefas" subtitle="Arraste o trabalho entre as etapas até a conclusão" action={<div style={{ display: "flex", gap: 10 }}><Button onClick={() => setMinhas(!minhas)}>{minhas ? "Ver todas" : "Só as minhas"}</Button><Button variant="primary" icon={<Plus size={18} />} onClick={() => setEditando(null)}>Nova tarefa</Button></div>} />
    {lista.carregando ? <Carregando /> : (lista.dados ?? []).length === 0
      ? <Card><EmptyState title="Nenhuma tarefa ainda" text="Organize o trabalho da equipe em etapas: a fazer, em andamento, revisão e concluída." action={<Button variant="primary" onClick={() => setEditando(null)}><Plus size={16} />Criar primeira tarefa</Button>} /></Card>
      : <div className="kanban-board">{colunasKanban.map(([st, nome], idx) => {
        const itens = tarefas.filter((t) => t.status === st)
        return <div className="kanban-col" key={st} onDragOver={(e) => e.preventDefault()} onDrop={(e) => { const t = tarefas.find((x) => x.id === e.dataTransfer.getData("id")); if (t && t.status !== st) mover(t, st) }}>
          <div><strong>{nome}</strong><Badge tone="neutral">{itens.length}</Badge></div>
          {itens.map((t) => <Card key={t.id} onClick={() => setEditando(t)}><div draggable onDragStart={(e) => e.dataTransfer.setData("id", t.id)} style={{ display: "block", margin: 0 }}>
            <Badge tone={tomPrioridade(t.prioridade)}>{t.prioridade}</Badge>
            <strong style={{ display: "block", marginTop: 8 }}>{t.titulo}</strong>
            <small className="x-muted" style={{ display: "block", marginTop: 4 }}>{t.processo?.numero_cnj ?? t.processo?.titulo ?? ""}</small>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}><span className="x-muted" style={{ fontSize: 12 }}>{t.prazo ? `Até ${data(t.prazo)}` : "Sem data"}</span>{t.responsavel?.nome && <Avatar initials={iniciais(t.responsavel.nome)} small />}</div>
            {idx < colunasKanban.length - 1 && <Button variant="ghost" onClick={(e) => { e.stopPropagation(); mover(t, colunasKanban[idx + 1][0]) }}>Avançar <ChevronRight size={14} /></Button>}
          </div></Card>)}
        </div>
      })}</div>}
    {editando !== undefined && <Formulario titulo={editando ? "Editar tarefa" : "Nova tarefa"} campos={camposTarefa} inicial={editando} onFechar={() => setEditando(undefined)}
      onSalvar={async (v) => { if (editando) await gravar.atualizar(editando.id, v); else await gravar.criar({ ...v, origem: "manual" }); aviso("Tarefa salva"); await lista.recarregar() }}
      onExcluir={editando ? async () => { await gravar.excluir(editando.id); aviso("Tarefa excluída"); await lista.recarregar() } : undefined} />}
  </div>
}

function ListaTarefasEmbutida({ filtro, extras }: { filtro: (q: any) => any; extras: () => Linha }) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { usuarioId } = useEscritorio()
  return <PaginaLista embutido titulo="Tarefas do processo" tabela="tarefas" select="*, responsavel:usuarios!tarefas_responsavel_id_fkey(nome)" filtro={filtro} ordem={{ coluna: "prazo", asc: true }} nomeItem="tarefa"
    extrasGravar={(v) => ({ ...extras(), criado_por: usuarioId, responsavel_id: v.responsavel_id ?? usuarioId })}
    vazio={{ titulo: "Nenhuma tarefa", texto: "Crie tarefas ligadas a este processo. Elas aparecem também no quadro de Tarefas." }}
    colunas={[{ rotulo: "Tarefa", render: (l) => l.titulo }, { rotulo: "Etapa", render: (l) => colunasKanban.find(([k]) => k === l.status)?.[1] ?? l.status }, { rotulo: "Prioridade", render: (l) => <Badge tone={tomPrioridade(l.prioridade)}>{l.prioridade}</Badge> }, { rotulo: "Até", render: (l) => data(l.prazo) }, { rotulo: "Responsável", render: (l) => l.responsavel?.nome ?? "—" }]}
    campos={camposTarefa.filter((c) => c.chave !== "processo_id")} />
}

/* ================================================================== */
/* PUBLICAÇÕES                                                          */

export function Publicacoes({ navigate }: { navigate: (r: string) => void }) {
  const { usuarioId } = useEscritorio()
  const [aberta, setAberta] = useState<Linha | null>(null)
  const [recarga, setRecarga] = useState(0)
  const monit = useConsulta<Linha[]>(() => db.from("monitoramentos").select("*").eq("ativo", true), [])
  const marcar = async (l: Linha, status: string) => {
    const { error } = await db.from("publicacoes").update({ status, ...(status === "tratada" ? { tratada_por: usuarioId, tratada_em: new Date().toISOString() } : {}) }).eq("id", l.id)
    aviso(error ? mensagemErro(error) : status === "tratada" ? "Publicação tratada" : "Marcada como lida")
    setAberta(null); setRecarga((r) => r + 1)
  }
  return <>
    <PaginaLista titulo="Publicações" subtitulo={(monit.dados ?? []).length ? `${monit.dados!.length} monitoramento(s) ativo(s)` : "A captura automática pela OAB está em ativação. Por enquanto, cadastre as publicações manualmente."}
      tabela="publicacoes" select="*, processo:processos(id, numero_cnj, titulo)" ordem={{ coluna: "data_publicacao" }} nomeItem="publicação" chaveRecarga={recarga}
      vazio={{ titulo: "Nenhuma publicação", texto: "As intimações do Diário de Justiça aparecem aqui para a equipe ler, classificar e transformar em prazo." }}
      filtrosRapidos={[{ rotulo: "Não lidas", teste: (l) => l.status === "nova" }, { rotulo: "Lidas", teste: (l) => l.status === "lida" }, { rotulo: "Tratadas", teste: (l) => l.status === "tratada" }, { rotulo: "Todas", teste: () => true }]}
      extrasGravar={(v) => ({ status: v.status ?? "nova", numero_cnj: v.numero_cnj ? formatarCnj(String(v.numero_cnj)) : null })}
      aoAbrir={(l) => setAberta(l)}
      colunas={[
        { rotulo: "Publicada em", render: (l) => data(l.data_publicacao ?? l.created_at) },
        { rotulo: "Processo", render: (l) => l.processo?.numero_cnj ?? l.numero_cnj ?? "Não vinculado" },
        { rotulo: "Trecho", render: (l) => <span>{String(l.texto).slice(0, 110)}{String(l.texto).length > 110 ? "…" : ""}</span>, busca: (l) => l.texto },
        { rotulo: "Urgência", render: (l) => l.urgencia ? <Badge tone={l.urgencia === "critica" || l.urgencia === "alta" ? "danger" : "warning"}>{l.urgencia}</Badge> : "—" },
        { rotulo: "Situação", render: (l) => <Badge tone={l.status === "nova" ? "gold" : l.status === "tratada" ? "success" : "neutral"}>{l.status}</Badge> },
      ]}
      campos={[
        { chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos" },
        { chave: "numero_cnj", rotulo: "Número do processo (se não estiver cadastrado)" },
        { chave: "tipo", rotulo: "Tipo", tipo: "lista", opcoes: [["intimacao", "Intimação"], ["publicacao", "Publicação"], ["citacao", "Citação"], ["distribuicao", "Distribuição"]], padrao: "intimacao" },
        { chave: "diario", rotulo: "Diário", dica: "Ex.: DJEN, DJES" },
        { chave: "data_publicacao", rotulo: "Data da publicação", tipo: "data" },
        { chave: "urgencia", rotulo: "Urgência", tipo: "lista", opcoes: [["baixa", "Baixa"], ["media", "Média"], ["alta", "Alta"], ["critica", "Crítica"]] },
        { chave: "texto", rotulo: "Texto da publicação", tipo: "area", obrigatorio: true },
      ]} />
    {aberta && <Formulario titulo="Publicação" campos={[]} onFechar={() => setAberta(null)} onSalvar={async () => marcar(aberta, "tratada")} textoSalvar="Marcar como tratada"
      onExcluir={async () => { const { error } = await db.from("publicacoes").delete().eq("id", aberta.id); if (error) throw error; aviso("Publicação excluída"); setRecarga((r) => r + 1) }}>
      <p className="x-muted">{aberta.processo?.numero_cnj ?? aberta.numero_cnj ?? "Sem processo vinculado"} · {data(aberta.data_publicacao)}</p>
      <div className="publication-text" style={{ whiteSpace: "pre-wrap", margin: "12px 0", maxHeight: 320, overflow: "auto" }}>{aberta.texto}</div>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {aberta.status === "nova" && <Button onClick={() => marcar(aberta, "lida")}>Marcar como lida</Button>}
        {aberta.processo?.id && <Button onClick={() => navigate(`processo/${aberta.processo.id}`)}>Abrir processo</Button>}
        <Button onClick={() => navigate("agenda")}>Cadastrar prazo</Button>
      </div>
    </Formulario>}
  </>
}

/* ================================================================== */
/* Partes compartilhadas com o Financeiro e Documentos                  */

export const camposLancamento: Campo[] = [
  { chave: "tipo", rotulo: "Tipo", tipo: "lista", obrigatorio: true, opcoes: [["receita", "Receita (entrada)"], ["despesa", "Despesa (saída)"]], padrao: "receita" },
  { chave: "categoria", rotulo: "Categoria", tipo: "lista", obrigatorio: true, opcoes: [["Honorários contratuais", "Honorários contratuais"], ["Honorários de êxito", "Honorários de êxito"], ["Honorários sucumbenciais", "Honorários sucumbenciais"], ["Consultoria", "Consultoria"], ["Custas processuais", "Custas processuais"], ["Despesas reembolsáveis", "Despesas reembolsáveis"], ["Aluguel", "Aluguel"], ["Salários", "Salários"], ["Impostos", "Impostos"], ["Sistemas e assinaturas", "Sistemas e assinaturas"], ["Outros", "Outros"]] },
  { chave: "descricao", rotulo: "Descrição", obrigatorio: true, largo: true },
  { chave: "valor", rotulo: "Valor", tipo: "moeda", obrigatorio: true },
  { chave: "vencimento", rotulo: "Vencimento", tipo: "data", obrigatorio: true },
  { chave: "status", rotulo: "Situação", tipo: "lista", opcoes: [["pendente", "Pendente"], ["pago", "Pago"], ["cancelado", "Cancelado"]], padrao: "pendente" },
  { chave: "pago_em", rotulo: "Pago em", tipo: "data" },
  { chave: "forma_pagamento", rotulo: "Forma de pagamento", tipo: "lista", opcoes: [["pix", "Pix"], ["boleto", "Boleto"], ["cartao", "Cartão"], ["transferencia", "Transferência"], ["dinheiro", "Dinheiro"], ["deposito_judicial", "Depósito judicial"], ["outro", "Outro"]] },
  { chave: "cliente_id", rotulo: "Cliente", tipo: "ref", ref: "clientes" },
  { chave: "reembolsavel", rotulo: "Despesa reembolsável pelo cliente", tipo: "sim_nao" },
]
export const colunasLancamento = [
  { rotulo: "Vencimento", render: (l: Linha) => data(l.vencimento) },
  { rotulo: "Descrição", render: (l: Linha) => <div><strong>{l.descricao}</strong><br /><small className="x-muted">{l.categoria}{l.cliente?.nome ? ` · ${l.cliente.nome}` : ""}</small></div>, busca: (l: Linha) => `${l.descricao} ${l.categoria} ${l.cliente?.nome ?? ""}` },
  { rotulo: "Valor", render: (l: Linha) => <strong style={{ color: l.tipo === "despesa" ? "var(--danger, #b42318)" : undefined }}>{l.tipo === "despesa" ? "− " : ""}{moeda(l.valor)}</strong> },
  { rotulo: "Situação", render: (l: Linha) => <Badge tone={l.status === "pago" ? "success" : l.status === "atrasado" ? "danger" : l.status === "cancelado" ? "neutral" : "warning"}>{l.status}</Badge> },
]

export function ListaDocumentos({ filtro, extras, embutido = false }: { filtro?: (q: any) => any; extras?: () => Linha; embutido?: boolean }) { // eslint-disable-line @typescript-eslint/no-explicit-any
  const { escritorioId, usuarioId } = useEscritorio()
  const [recarga, setRecarga] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [assinar, setAssinar] = useState<Linha | null>(null)
  const enviar = async (arquivos: FileList | null) => {
    if (!arquivos?.length) return
    setEnviando(true)
    for (const f of Array.from(arquivos)) {
      const caminho = `${escritorioId}/${crypto.randomUUID()}-${f.name.replace(/[^\w.\-]/g, "_")}`
      const up = await db.storage.from("documentos").upload(caminho, f, { contentType: f.type || undefined })
      if (up.error) { aviso(mensagemErro(up.error)); continue }
      const { error } = await db.from("documentos").insert({ escritorio_id: escritorioId, nome: f.name, tipo: "arquivo", storage_path: caminho, mime: f.type, tamanho_bytes: f.size, criado_por: usuarioId, ...(extras?.() ?? {}) })
      if (error) aviso(mensagemErro(error))
    }
    setEnviando(false); aviso("Arquivo(s) enviado(s)"); setRecarga((r) => r + 1)
  }
  const abrir = async (l: Linha) => {
    if (!l.storage_path) return
    const { data: u, error } = await db.storage.from("documentos").createSignedUrl(l.storage_path, 300)
    if (error || !u) { aviso("Não foi possível abrir o arquivo."); return }
    window.open(u.signedUrl, "_blank", "noopener")
  }
  const botaoEnvio = <label className="btn btn-secondary" style={{ cursor: "pointer" }}>{enviando ? "Enviando..." : "Enviar arquivos"}<input type="file" multiple hidden onChange={(e) => { enviar(e.target.files); e.target.value = "" }} /></label>
  return <><PaginaLista embutido={embutido} titulo="Documentos" subtitulo="Arquivos do escritório guardados com segurança no Brasil" tabela="documentos" select="*, processo:processos(numero_cnj), cliente:clientes(nome)" filtro={filtro} nomeItem="documento" chaveRecarga={recarga} acoes={botaoEnvio}
    extrasGravar={(v) => ({ ...(extras?.() ?? {}), criado_por: usuarioId, tipo: v.tipo ?? "outro" })}
    vazio={{ titulo: "Nenhum documento", texto: "Envie PDFs, contratos, procurações e provas. Eles ficam organizados por cliente e processo." }}
    colunas={[
      { rotulo: "Nome", render: (l) => <div><strong>{l.nome}</strong><br /><small className="x-muted">{l.tamanho_bytes ? `${Math.max(1, Math.round(l.tamanho_bytes / 1024))} KB` : l.conteudo_html ? "Gerado no DireitoGest" : "Registro sem arquivo"}</small></div>, busca: (l) => l.nome },
      { rotulo: "Tipo", render: (l) => <Badge tone="neutral">{l.tipo}</Badge> },
      { rotulo: "Vínculo", render: (l) => l.processo?.numero_cnj ?? l.cliente?.nome ?? "—" },
      { rotulo: "Enviado em", render: (l) => dataHora(l.created_at) },
      { rotulo: "", render: (l) => l.storage_path ? <Button variant="ghost" onClick={(e) => { e.stopPropagation(); abrir(l) }}>Abrir</Button> : l.conteudo_html ? <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}><Button variant="ghost" onClick={(e) => { e.stopPropagation(); abrirParaImprimir(l.nome, l.conteudo_html) }}>Abrir</Button><Button variant="ghost" onClick={(e) => { e.stopPropagation(); setAssinar(l) }}>Enviar para assinatura</Button></div> : null },
    ]}
    campos={[
      { chave: "nome", rotulo: "Nome do documento", obrigatorio: true, largo: true },
      { chave: "tipo", rotulo: "Tipo", tipo: "lista", opcoes: [["peca", "Peça"], ["contrato", "Contrato"], ["procuracao", "Procuração"], ["prova", "Prova"], ["comprovante", "Comprovante"], ["autos", "Autos"], ["arquivo", "Arquivo"], ["outro", "Outro"]] },
      { chave: "pasta", rotulo: "Pasta" },
      ...(extras ? [] : [{ chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos" } as Campo, { chave: "cliente_id", rotulo: "Cliente", tipo: "ref", ref: "clientes" } as Campo]),
      { chave: "visivel_cliente", rotulo: "Visível no portal do cliente", tipo: "sim_nao" },
    ]} />
    {assinar && <EnviarAssinatura documento={assinar} onFechar={() => setAssinar(null)} />}
  </>
}
