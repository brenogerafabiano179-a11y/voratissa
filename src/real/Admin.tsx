import { useMemo, useState } from "react"
import { Plug, ShieldCheck, UserPlus } from "lucide-react"
import { Avatar, Badge, Button, Card, EmptyState, Input, PageTitle, SectionHeading, Select, Table, Tabs } from "../components/ui"
import { convidarMembro } from "../lib/api"
import { useSessao } from "../lib/sessao"
import { data, dataHora, db, diasAte, iniciais, mensagemErro, moeda, tempoRelativo, useConsulta, type Linha } from "../lib/dados"
import { aviso, Carregando, EmAtivacao, rotulos, useEscritorio } from "./Base"
import { AppearanceTab } from "./Apoio"
import { Bloqueado, NOMES_NIVEL, NOMES_RECURSO, usePlano, type Plano as TipoPlano } from "../lib/plano"
import { CheckCircle2, Lock } from "lucide-react"
import { descreverAcao } from "./Trabalho"
import { useTheme } from "../theme"

/* ================================================================== */
/* EQUIPE                                                               */

const perfis = Object.entries(rotulos.perfil) as [string, string][]

export function Equipe({ navigate }: { navigate: (r: string) => void }) {
  const { perfil: meuPerfil, usuarioId } = useEscritorio()
  const plano = usePlano()
  const socio = meuPerfil === "socio"
  const membros = useConsulta<Linha[]>(() => db.from("usuarios").select("*").order("nome"), [])
  const convites = useConsulta<Linha[]>(() => db.from("convites").select("*").eq("status", "pendente").order("created_at", { ascending: false }), [])
  const [nome, setNome] = useState("")
  const [email, setEmail] = useState("")
  const [perfil, setPerfil] = useState("advogado")
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState("")
  const convidar = async () => {
    if (!email.includes("@")) { setErro("Informe um e-mail válido."); return }
    setEnviando(true); setErro("")
    try { await convidarMembro(email.trim(), nome.trim(), perfil as "advogado"); aviso("Convite enviado por e-mail"); setNome(""); setEmail(""); await convites.recarregar() }
    catch (e) { setErro(mensagemErro(e)) } finally { setEnviando(false) }
  }
  const alterar = async (m: Linha, campos: Linha) => {
    const { error } = await db.from("usuarios").update(campos).eq("id", m.id)
    aviso(error ? mensagemErro(error) : "Membro atualizado"); await membros.recarregar()
  }
  const cancelarConvite = async (c: Linha) => {
    const { error } = await db.from("convites").update({ status: "cancelado" }).eq("id", c.id)
    aviso(error ? mensagemErro(error) : "Convite cancelado"); await convites.recarregar()
  }
  const limite = plano.efetivo?.max_usuarios == null ? 100000 : plano.efetivo.max_usuarios + plano.usuariosExtras
  const total = (membros.dados ?? []).filter((m) => m.ativo && m.perfil !== "correspondente").length
  return <div className="page">
    <PageTitle title="Equipe" subtitle={`${(membros.dados ?? []).length} membro(s) · ${limite >= 100000 ? "usuários ilimitados" : `seu plano permite até ${limite} usuários`}${plano.emTeste ? " durante o teste" : ""}`} />
    {socio && <Card><SectionHeading title="Convidar membro" />
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr 200px auto", alignItems: "end" }}>
        <Input label="Nome" value={nome} onChange={(e) => setNome(e.target.value)} />
        <Input label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Select label="Perfil" value={perfil} onChange={setPerfil}>{perfis.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        <Button variant="primary" icon={<UserPlus size={16} />} onClick={convidar} disabled={enviando || (total >= limite && perfil !== "correspondente")}>{enviando ? "Enviando..." : "Convidar"}</Button>
      </div>
      {total >= limite && <div style={{ marginTop: 10, display: "flex", gap: 10, alignItems: "center" }}><p className="x-muted">Limite de usuários do plano atingido. Correspondentes não contam no limite.</p><Button onClick={() => navigate("plano")}>Ver planos</Button></div>}
      {erro && <p className="auth-erro">{erro}</p>}
    </Card>}
    <Card style={{ marginTop: 16 }}>
      <SectionHeading title="Membros" />
      {membros.carregando ? <Carregando /> : <Table headers={["Membro", "Perfil", "OAB", "Último acesso", "Situação"]} rows={(membros.dados ?? []).map((m) => [
        <div key="n" style={{ display: "flex", alignItems: "center", gap: 10 }}><Avatar initials={iniciais(m.nome)} small /><div><strong>{m.nome}{m.id === usuarioId ? " (você)" : ""}</strong><br /><small className="x-muted">{m.email}</small></div></div>,
        socio && m.id !== usuarioId ? <select key="p" value={m.perfil} onChange={(e) => alterar(m, { perfil: e.target.value })}>{perfis.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select> : rotulos.perfil[m.perfil] ?? m.perfil,
        m.oab_numero ? `OAB/${m.oab_uf ?? ""} ${m.oab_numero}` : m.oab_uf ? `OAB/${m.oab_uf}` : "—",
        m.ultimo_acesso_em ? tempoRelativo(m.ultimo_acesso_em) : "—",
        socio && m.id !== usuarioId ? <Button key="a" variant="ghost" onClick={() => alterar(m, { ativo: !m.ativo })}>{m.ativo ? "Desativar" : "Reativar"}</Button> : <Badge key="b" tone={m.ativo ? "success" : "neutral"}>{m.ativo ? "Ativo" : "Inativo"}</Badge>,
      ])} />}
    </Card>
    {(convites.dados ?? []).length > 0 && <Card style={{ marginTop: 16 }}><SectionHeading title="Convites pendentes" />
      <Table headers={["E-mail", "Perfil", "Enviado", ""]} rows={convites.dados!.map((c) => [c.email, rotulos.perfil[c.perfil] ?? c.perfil, data(c.created_at), socio ? <Button key="c" variant="ghost" onClick={() => cancelarConvite(c)}>Cancelar</Button> : null])} />
    </Card>}
  </div>
}

/* ================================================================== */
/* SEGURANÇA E LGPD                                                     */

export function Seguranca() {
  const logs = useConsulta<Linha[]>(() => db.from("audit_logs").select("*, usuario:usuarios(nome)").order("created_at", { ascending: false }).limit(300), [])
  const [aba, setAba] = useState("Auditoria")
  return <div className="page">
    <PageTitle title="Segurança e LGPD" subtitle="Registro de quem fez o quê e proteção dos dados dos clientes" />
    <Card className="security-score" style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}><ShieldCheck size={24} /><div><strong>Dados isolados por escritório</strong><p className="x-muted">Cada escritório só enxerga os próprios dados. Processos sigilosos só aparecem para a equipe vinculada. Os dados ficam no Brasil (São Paulo).</p></div></Card>
    <Tabs items={["Auditoria", "LGPD"]} active={aba} onChange={setAba} />
    {aba === "Auditoria" && <Card>{logs.carregando ? <Carregando /> : (logs.dados ?? []).length === 0 ? <EmptyState title="Sem registros ainda" text="Cadastros, alterações, exclusões e acessos a processos ficam registrados aqui." />
      : <Table headers={["Quando", "Quem", "Ação", "Item"]} rows={logs.dados!.map((l) => [dataHora(l.created_at), l.usuario?.nome ?? "Sistema", descreverAcao(l), `${l.entidade ?? ""} ${l.metadados?.nome ?? l.metadados?.numero_cnj ?? l.metadados?.titulo ?? ""}`.trim()])} />}</Card>}
    {aba === "LGPD" && <Card><SectionHeading title="Direitos do titular" /><p className="x-muted">Quando um cliente pedir a exclusão dos dados pessoais, abra a ficha do cliente e use “Excluir”, ou peça à Growthfy a anonimização, que mantém os processos e remove nome, documento e contatos.</p></Card>}
  </div>
}

/* ================================================================== */
/* INTEGRAÇÕES                                                          */

const catalogo: [string, string, string][] = [
  ["tribunais", "Tribunais e Diário Oficial", "Captura automática de andamentos e publicações pela OAB"],
  ["whatsapp", "WhatsApp", "Conversas com clientes e lembretes de cobrança"],
  ["email", "E-mail", "Caixa de entrada do escritório no Atendimento"],
  ["google_agenda", "Google Agenda", "Sincronizar prazos e audiências"],
  ["microsoft", "Microsoft 365", "Outlook e calendário"],
  ["certificado", "Certificado digital", "Protocolo e assinatura com certificado A1"],
  ["nfse", "Nota fiscal (NFS-e)", "Emissão de notas dos honorários"],
  ["contabilidade", "Contabilidade", "Envio dos lançamentos ao contador"],
]
export function Integracoes() {
  const plano = usePlano()
  const integ = useConsulta<Linha[]>(() => db.from("integracoes").select("tipo, status, updated_at"), [])
  return <div className="page">
    <PageTitle title="Integrações" subtitle="Conecte o DireitoGest às ferramentas do escritório" />
    <div className="integration-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 14 }}>{catalogo.map(([tipo, nome, desc]) => {
      const i = (integ.dados ?? []).find((x) => x.tipo === tipo)
      return <Card key={tipo}><Plug size={22} /><h3 style={{ marginTop: 10 }}>{nome}</h3><p className="x-muted" style={{ margin: "6px 0 12px" }}>{desc}</p>{i?.status === "conectado" ? <Badge tone="success">Conectado</Badge> : <Badge tone="gold">Em ativação</Badge>}</Card>
    })}
      {[["api", "API aberta", "Ligue o DireitoGest a outros sistemas do escritório"]].map(([r, nome, desc]) => {
        return <Card key={r}><Plug size={22} /><h3 style={{ marginTop: 10 }}>{nome}</h3><p className="x-muted" style={{ margin: "6px 0 12px" }}>{desc}</p>{plano.tem(r) ? <Badge tone="gold">Em ativação</Badge> : <Badge tone="neutral"><Lock size={12} /> Plano Elite</Badge>}</Card>
    })}</div>
  </div>
}

/* ================================================================== */
/* CONFIGURAÇÕES                                                        */

export function Configuracoes() {
  const { escritorio, escritorioId, perfil, eu } = useEscritorio()
  const { recarregar } = useSessao()
  const [theme, setTheme] = useTheme()
  const [aba, setAba] = useState("Escritório")
  const [esc, setEsc] = useState({ nome: escritorio?.nome ?? "", cnpj: escritorio?.cnpj ?? "", email: escritorio?.email ?? "", telefone: escritorio?.telefone ?? "", cidade: escritorio?.cidade ?? "", uf: escritorio?.uf ?? "" })
  const [meu, setMeu] = useState({ nome: eu?.nome ?? "", telefone: eu?.telefone ?? "", oab_numero: eu?.oab_numero ?? "", oab_uf: eu?.oab_uf ?? "" })
  const [salvando, setSalvando] = useState(false)
  const salvarEsc = async () => {
    setSalvando(true)
    const { error } = await db.from("escritorios").update({ ...esc, cnpj: esc.cnpj || null, email: esc.email || null, uf: esc.uf || null }).eq("id", escritorioId)
    setSalvando(false); aviso(error ? mensagemErro(error) : "Dados do escritório salvos"); if (!error) await recarregar()
  }
  const salvarMeu = async () => {
    setSalvando(true)
    const { error } = await db.from("usuarios").update({ ...meu, oab_uf: meu.oab_uf || null, oab_numero: meu.oab_numero || null }).eq("id", eu!.id)
    setSalvando(false); aviso(error ? mensagemErro(error) : "Seus dados foram salvos"); if (!error) await recarregar()
  }
  return <div className="page">
    <PageTitle title="Configurações" subtitle="Dados do escritório, seu perfil e aparência" />
    <Tabs items={["Escritório", "Meu perfil", "Aparência"]} active={aba} onChange={setAba} />
    {aba === "Escritório" && <Card>
      <div className="form-grid">
        <Input label="Nome do escritório" value={esc.nome} onChange={(e) => setEsc({ ...esc, nome: e.target.value })} />
        <Input label="CNPJ" value={esc.cnpj} onChange={(e) => setEsc({ ...esc, cnpj: e.target.value })} />
        <Input label="E-mail" type="email" value={esc.email} onChange={(e) => setEsc({ ...esc, email: e.target.value })} />
        <Input label="Telefone" value={esc.telefone} onChange={(e) => setEsc({ ...esc, telefone: e.target.value })} />
        <Input label="Cidade" value={esc.cidade} onChange={(e) => setEsc({ ...esc, cidade: e.target.value })} />
        <Select label="UF" value={esc.uf} onChange={(v) => setEsc({ ...esc, uf: v })}><option value="">Selecione</option>{rotulos.ufs.map(([u]) => <option key={u} value={u}>{u}</option>)}</Select>
      </div>
      {perfil === "socio" ? <Button variant="primary" onClick={salvarEsc} disabled={salvando} style={{ marginTop: 16 }}>Salvar</Button> : <p className="x-muted" style={{ marginTop: 12 }}>Somente sócios alteram os dados do escritório.</p>}
    </Card>}
    {aba === "Meu perfil" && <Card>
      <div className="form-grid">
        <Input label="Nome" value={meu.nome} onChange={(e) => setMeu({ ...meu, nome: e.target.value })} />
        <Input label="WhatsApp" value={meu.telefone} onChange={(e) => setMeu({ ...meu, telefone: e.target.value })} />
        <Input label="Número da OAB" value={meu.oab_numero} onChange={(e) => setMeu({ ...meu, oab_numero: e.target.value })} />
        <Select label="UF da OAB" value={meu.oab_uf} onChange={(v) => setMeu({ ...meu, oab_uf: v })}><option value="">Selecione</option>{rotulos.ufs.map(([u]) => <option key={u} value={u}>{u}</option>)}</Select>
      </div>
      <Button variant="primary" onClick={salvarMeu} disabled={salvando} style={{ marginTop: 16 }}>Salvar</Button>
    </Card>}
    {aba === "Aparência" && <AppearanceTab theme={theme} setTheme={setTheme} />}
  </div>
}

/* ================================================================== */
/* PLANO                                                                */

const gb = (bytes: number) => bytes / 1024 ** 3
const linha = { display: "flex", alignItems: "center", gap: 6 } as const
function Barra({ rotulo, usado, maximo, formato = (n: number) => String(n) }: { rotulo: string; usado: number; maximo: number | null; formato?: (n: number) => string }) {
  const pct = maximo ? Math.min(100, (usado / maximo) * 100) : 0
  return <div><div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}><span>{rotulo}</span><strong>{formato(usado)} {maximo ? `de ${formato(maximo)}` : "(ilimitado)"}</strong></div>
    <div className="progress"><span style={{ width: `${maximo ? pct : 4}%`, background: pct >= 90 ? "var(--danger, #b42318)" : undefined }} /></div></div>
}

export function Plano({ navigate }: { navigate: (r: string) => void }) {
  const { escritorio } = useEscritorio()
  const plano = usePlano()
  const uso = useConsulta<Linha>(() => db.rpc("uso_plano"), [])
  const dias = diasAte(escritorio?.trial_ends_at)
  const u = uso.dados ?? {}
  const ef = plano.efetivo
  const todosRecursos = Object.keys(NOMES_RECURSO)
  return <div className="page">
    <PageTitle title="Plano" subtitle="Seu plano, o uso de cada limite e o que cada plano libera" />
    <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
      <Card className="kpi-card"><span>Plano contratado</span><strong style={{ fontSize: 20 }}>{plano.contratado?.nome ?? "—"}</strong><small>{plano.contratado ? `${moeda(plano.contratado.preco_mensal)}/mês` : ""}</small></Card>
      <Card className="kpi-card"><span>Situação</span><strong style={{ fontSize: 20 }}>{escritorio?.status === "trialing" ? "Teste grátis" : escritorio?.status === "active" ? "Assinatura ativa" : escritorio?.status === "past_due" ? "Pagamento pendente" : escritorio?.status}</strong><small>{escritorio?.status === "trialing" && dias !== null ? `Termina em ${data(escritorio.trial_ends_at)} (${Math.max(0, dias)} dia(s))` : ""}</small></Card>
      <Card className="kpi-card"><span>Valendo agora</span><strong style={{ fontSize: 20 }}>{ef?.nome ?? "—"}</strong><small>{plano.emTeste ? "No teste grátis tudo fica liberado" : "Recursos e limites do seu plano"}</small></Card>
    </div>
    {ef && <Card style={{ marginBottom: 16 }}><SectionHeading title="Uso do plano" />
      <div style={{ display: "grid", gap: 14 }}>
        <Barra rotulo="Usuários" usado={Number(u.usuarios ?? 0)} maximo={ef.max_usuarios == null ? null : ef.max_usuarios + plano.usuariosExtras} />
        <Barra rotulo="Processos ativos" usado={Number(u.processos_ativos ?? 0)} maximo={ef.max_processos_ativos} />
        <Barra rotulo="OABs monitoradas" usado={Number(u.oabs ?? 0)} maximo={ef.max_oabs} />
        {ef.max_acoes_ia != null && <p className="x-muted" style={{ fontSize: 13 }}>DireitoGest IA: até {ef.max_acoes_ia.toLocaleString("pt-BR")} ações por mês</p>}
        <Barra rotulo="Armazenamento de documentos" usado={gb(Number(u.armazenamento_bytes ?? 0))} maximo={ef.armazenamento_gb} formato={(n) => n < 1 && n > 0 ? `${Math.max(1, Math.round(n * 1024))} MB` : n >= 1024 ? `${Math.round((n / 1024) * 10) / 10} TB` : `${Math.round(n * 10) / 10} GB`} />
      </div></Card>}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 14 }}>{(["start", "escritorio", "elite"] as const).map((nivel) => {
      const doNivel = plano.planos.filter((p: TipoPlano) => p.nivel === nivel)
      const base = doNivel[0]
      if (!base) return null
      const meu = plano.contratado?.nivel === nivel
      return <Card key={nivel} style={{ border: meu ? "2px solid var(--gold)" : undefined }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}><h3>{NOMES_NIVEL[nivel]}</h3>{meu && <Badge tone="gold">Seu plano</Badge>}</div>
        <div style={{ display: "grid", gap: 6, margin: "12px 0" }}>{doNivel.map((p: TipoPlano) => {
          const atual = p.id === plano.contratado?.id
          return <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", borderRadius: 8, background: atual ? "rgba(201,162,74,.14)" : "var(--surface-2, rgba(127,127,127,.06))", fontWeight: atual ? 600 : 400 }}>
            <span>Até {p.faixa_usuarios} usuários</span><span><strong>{moeda(p.preco_mensal)}</strong><span className="x-muted">/mês</span></span>
          </div>
        })}</div>
        <p className="x-muted" style={{ fontSize: 12.5, marginBottom: 10 }}>{base.max_processos_ativos ? "500 a 10.000 processos ativos conforme a faixa" : "Processos ilimitados"} · usuário extra {moeda(29)}/mês ({moeda(20)} acima de 30)</p>
        <div style={{ display: "grid", gap: 6, fontSize: 13 }}>
          <span style={linha}><CheckCircle2 size={14} style={{ flex: "none", color: "var(--success, #2e8b67)" }} /> Processos, prazos, agenda, clientes, documentos e financeiro</span>
          {todosRecursos.map((r) => base.recursos.includes(r)
            ? <span key={r} style={linha}><CheckCircle2 size={14} style={{ flex: "none", color: "var(--success, #2e8b67)" }} /> {NOMES_RECURSO[r]}</span>
            : <span key={r} className="x-muted" style={linha}><Lock size={13} style={{ flex: "none" }} /> {NOMES_RECURSO[r]}</span>)}
        </div>
      </Card>
    })}</div>
    <div style={{ marginTop: 16 }}><EmAtivacao titulo="Assinatura online em breve" texto="O pagamento por Pix e cartão dentro do sistema está sendo ativado. Até lá, para assinar ou mudar de plano, fale com o suporte." /></div>
  </div>
}

/* ================================================================== */
/* PAINEL GROWTHFY                                                      */

export function PainelGrowthfy() {
  const { perfil } = useSessao()
  const p = useConsulta<Linha>(() => db.rpc("painel_growthfy"), [])
  const planos = usePlano()
  const { recarregar } = useSessao()
  const alterarEscritorio = async (id: string, campos: Linha) => {
    const { error } = await db.from("escritorios").update(campos).eq("id", id)
    aviso(error ? mensagemErro(error) : "Escritório atualizado")
    await p.recarregar(); await recarregar()
  }
  if (!perfil?.is_platform_staff) return <div className="page"><EmptyState title="Área restrita" text="Somente a equipe Growthfy acessa este painel." /></div>
  if (p.carregando) return <div className="page"><Carregando /></div>
  const d = p.dados ?? {}
  const esc = (d.escritorios ?? []) as Linha[]
  return <div className="page">
    <PageTitle title="Painel Growthfy" subtitle="Todos os escritórios que usam o DireitoGest" />
    <div className="kpi-grid">
      <Card className="kpi-card"><span>Receita mensal (MRR)</span><strong>{moeda(d.mrr)}</strong></Card>
      <Card className="kpi-card"><span>Pagantes</span><strong>{d.pagantes ?? 0}</strong></Card>
      <Card className="kpi-card"><span>Em teste grátis</span><strong>{d.em_teste ?? 0}</strong></Card>
      <Card className="kpi-card"><span>Inadimplentes</span><strong>{d.inadimplentes ?? 0}</strong></Card>
      <Card className="kpi-card"><span>Cancelados (30 dias)</span><strong>{d.cancelados_30d ?? 0}</strong></Card>
    </div>
    <Card><SectionHeading title={`Escritórios (${esc.length})`} />
      {esc.length === 0 ? <EmptyState title="Nenhum escritório" text="Os cadastros do teste grátis aparecem aqui." />
        : <Table headers={["Escritório", "Plano", "Situação", "Usuários", "Processos", "Último acesso"]} rows={esc.map((e) => [
          <strong key="n">{e.nome}</strong>,
          <select key="p" value={e.plano} onChange={(ev) => alterarEscritorio(e.id, { plano: ev.target.value })}>{planos.planos.map((pl) => <option key={pl.id} value={pl.id}>{pl.nome}</option>)}</select>,
          <div key="s" style={{ display: "grid", gap: 4 }}><select value={e.status} onChange={(ev) => alterarEscritorio(e.id, { status: ev.target.value })}>{[["trialing", "Teste grátis"], ["active", "Ativa (pagante)"], ["past_due", "Pagamento pendente"], ["inactive", "Inativa"], ["suspended", "Suspensa"]].map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>{e.status === "trialing" && <small className="x-muted">até {data(e.trial_ends_at)}</small>}</div>,
          e.usuarios, e.processos, e.ultimo_acesso ? tempoRelativo(e.ultimo_acesso) : "—",
        ])} />}
    </Card>
    <ErrosSistema />
  </div>
}

/** Erros registrados pelo monitor, agrupados pelo mesmo problema. */
function ErrosSistema() {
  const [verResolvidos, setVerResolvidos] = useState(false)
  const [aberto, setAberto] = useState<string | null>(null)
  const lista = useConsulta<Linha[]>(() => db.from("erros_sistema").select("*, escritorio:escritorios(nome), usuario:usuarios(nome)").gte("created_at", new Date(Date.now() - 30 * 864e5).toISOString()).order("created_at", { ascending: false }).limit(1000), [])
  const grupos = useMemo(() => {
    const m = new Map<string, { assinatura: string; ultimo: Linha; total: number; pessoas: Set<string>; escritorios: Set<string>; primeira: string; resolvido: boolean }>()
    for (const e of lista.dados ?? []) {
      const g = m.get(e.assinatura)
      if (!g) m.set(e.assinatura, { assinatura: e.assinatura, ultimo: e, total: 1, pessoas: new Set(e.usuario_id ? [e.usuario_id] : []), escritorios: new Set(e.escritorio?.nome ? [e.escritorio.nome] : []), primeira: e.created_at, resolvido: Boolean(e.resolvido_em) })
      else { g.total++; if (e.usuario_id) g.pessoas.add(e.usuario_id); if (e.escritorio?.nome) g.escritorios.add(e.escritorio.nome); g.primeira = e.created_at; if (!e.resolvido_em) g.resolvido = false }
    }
    return [...m.values()]
  }, [lista.dados])
  const visiveis = grupos.filter((g) => verResolvidos || !g.resolvido)
  const resolver = async (assinatura: string) => {
    const { error } = await db.from("erros_sistema").update({ resolvido_em: new Date().toISOString() }).eq("assinatura", assinatura).is("resolvido_em", null)
    aviso(error ? mensagemErro(error) : "Erro marcado como resolvido")
    await lista.recarregar()
  }
  const abertos = grupos.filter((g) => !g.resolvido).length
  return <Card style={{ marginTop: 16 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
      <SectionHeading title={`Erros do sistema (${abertos} em aberto)`} />
      <Button variant="ghost" onClick={() => setVerResolvidos(!verResolvidos)}>{verResolvidos ? "Esconder resolvidos" : "Ver resolvidos"}</Button>
    </div>
    <p className="x-muted" style={{ marginBottom: 12 }}>Erros que aconteceram no navegador dos usuários nos últimos 30 dias. Um erro novo também chega no sino de notificações.</p>
    {lista.carregando ? <Carregando /> : visiveis.length === 0 ? <EmptyState title="Nenhum erro em aberto" text="Quando algo quebrar na tela de alguém, aparece aqui." />
      : visiveis.map((g) => <div key={g.assinatura} style={{ borderTop: "1px solid var(--border)", padding: "12px 0" }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap" }}>
          <button onClick={() => setAberto(aberto === g.assinatura ? null : g.assinatura)} style={{ border: 0, background: "transparent", color: "inherit", textAlign: "left", cursor: "pointer", flex: 1, minWidth: 260, padding: 0 }}>
            <strong style={{ display: "block", wordBreak: "break-word" }}>{g.ultimo.mensagem}</strong>
            <small className="x-muted">{g.total} vez(es) · {g.pessoas.size} pessoa(s) · {g.escritorios.size ? [...g.escritorios].join(", ") : "sem login"} · última {tempoRelativo(g.ultimo.created_at)} · tela {g.ultimo.url ?? "—"}</small>
          </button>
          {g.resolvido ? <Badge tone="success">Resolvido</Badge> : <Button onClick={() => resolver(g.assinatura)}>Marcar como resolvido</Button>}
        </div>
        {aberto === g.assinatura && <div style={{ marginTop: 10, display: "grid", gap: 6 }}>
          <small className="x-muted">Primeira vez: {tempoRelativo(g.primeira)} · versão {g.ultimo.versao ?? "—"} · {g.ultimo.navegador ?? ""}</small>
          {g.ultimo.pilha && <pre style={{ margin: 0, padding: 12, borderRadius: 8, background: "var(--surface-2, rgba(127,127,127,.08))", fontSize: 12, overflowX: "auto", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{g.ultimo.pilha}</pre>}
        </div>}
      </div>)}
  </Card>
}

/* ================================================================== */
/* ASSISTENTE DE IA                                                     */

export function PaginaIA({ navigate }: { navigate: (r: string) => void }) {
  const plano = usePlano()
  return <div className="page"><PageTitle title="DireitoGest IA" subtitle="Assistente que executa tarefas e tira dúvidas sobre o sistema" />
    {!plano.tem("ia") ? <Bloqueado recurso="ia" navigate={navigate} /> : <EmAtivacao titulo="A inteligência artificial está em ativação" texto="Em breve a IA vai resumir processos, sugerir prazos a partir das publicações, redigir peças com os modelos do escritório e responder dúvidas sobre o sistema." />}</div>
}

