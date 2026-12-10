import { useState } from "react"
import { Plug, ShieldCheck, UserPlus } from "lucide-react"
import { Avatar, Badge, Button, Card, EmptyState, Input, PageTitle, SectionHeading, Select, Table, Tabs } from "../components/ui"
import { convidarMembro } from "../lib/api"
import { useSessao } from "../lib/sessao"
import { data, dataHora, db, diasAte, iniciais, mensagemErro, moeda, tempoRelativo, useConsulta, type Linha } from "../lib/dados"
import { aviso, Carregando, EmAtivacao, rotulos, useEscritorio } from "./Base"
import { AppearanceTab } from "./Apoio"
import { descreverAcao } from "./Trabalho"
import { useTheme } from "../theme"

/* ================================================================== */
/* EQUIPE                                                               */

const perfis = Object.entries(rotulos.perfil) as [string, string][]

export function Equipe() {
  const { perfil: meuPerfil, usuarioId, escritorio } = useEscritorio()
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
  const limite = { pequeno: 5, medio: 20, grande: 1000 }[String(escritorio?.plano_porte)] ?? 5
  const total = (membros.dados ?? []).filter((m) => m.ativo).length + (convites.dados ?? []).length
  return <div className="page">
    <PageTitle title="Equipe" subtitle={`${(membros.dados ?? []).length} membro(s) · seu plano permite até ${limite >= 1000 ? "usuários ilimitados" : `${limite} usuários`}`} />
    {socio && <Card><SectionHeading title="Convidar membro" />
      <div className="form-grid" style={{ gridTemplateColumns: "1fr 1fr 200px auto", alignItems: "end" }}>
        <Input label="Nome" value={nome} onChange={(e) => setNome(e.target.value)} />
        <Input label="E-mail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Select label="Perfil" value={perfil} onChange={setPerfil}>{perfis.map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
        <Button variant="primary" icon={<UserPlus size={16} />} onClick={convidar} disabled={enviando || total >= limite}>{enviando ? "Enviando..." : "Convidar"}</Button>
      </div>
      {total >= limite && <p className="x-muted" style={{ marginTop: 8 }}>Limite de usuários do plano atingido.</p>}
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
  const integ = useConsulta<Linha[]>(() => db.from("integracoes").select("tipo, status, updated_at"), [])
  return <div className="page">
    <PageTitle title="Integrações" subtitle="Conecte o DireitoGest às ferramentas do escritório" />
    <div className="integration-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 14 }}>{catalogo.map(([tipo, nome, desc]) => {
      const i = (integ.dados ?? []).find((x) => x.tipo === tipo)
      return <Card key={tipo}><Plug size={22} /><h3 style={{ marginTop: 10 }}>{nome}</h3><p className="x-muted" style={{ margin: "6px 0 12px" }}>{desc}</p>{i?.status === "conectado" ? <Badge tone="success">Conectado</Badge> : <Badge tone="gold">Em ativação</Badge>}</Card>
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

export function Plano() {
  const { escritorio } = useEscritorio()
  const ass = useConsulta<Linha>(() => db.from("assinaturas").select("*").maybeSingle(), [])
  const dias = diasAte(escritorio?.trial_ends_at)
  const porte = { pequeno: "Pequeno (até 5 usuários)", medio: "Médio (até 20 usuários)", grande: "Grande (usuários ilimitados)" }[String(escritorio?.plano_porte)] ?? escritorio?.plano_porte
  const nivel = { essencial: "Essencial", profissional: "Profissional", avancado: "Avançado" }[String(escritorio?.plano_nivel)] ?? escritorio?.plano_nivel
  return <div className="page">
    <PageTitle title="Plano" subtitle="Seu plano e a situação da assinatura" />
    <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
      <Card className="kpi-card"><span>Porte</span><strong style={{ fontSize: 18 }}>{porte}</strong></Card>
      <Card className="kpi-card"><span>Nível</span><strong style={{ fontSize: 18 }}>{nivel}</strong></Card>
      <Card className="kpi-card"><span>Situação</span><strong style={{ fontSize: 18 }}>{escritorio?.status === "trialing" ? "Teste grátis" : escritorio?.status === "active" ? "Assinatura ativa" : escritorio?.status}</strong><small>{escritorio?.status === "trialing" && dias !== null ? `Termina em ${data(escritorio.trial_ends_at)} (${Math.max(0, dias)} dia(s))` : ass.dados?.valor_mensal ? `${moeda(ass.dados.valor_mensal)}/mês` : ""}</small></Card>
    </div>
    <EmAtivacao titulo="Assinatura online em breve" texto="O pagamento por Pix e cartão dentro do sistema está sendo ativado. Durante o teste grátis você usa tudo normalmente." />
  </div>
}

/* ================================================================== */
/* PAINEL GROWTHFY                                                      */

export function PainelGrowthfy() {
  const { perfil } = useSessao()
  const p = useConsulta<Linha>(() => db.rpc("painel_growthfy"), [])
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
          <strong key="n">{e.nome}</strong>, `${e.porte} · ${e.nivel}`,
          <Badge key="s" tone={e.status === "active" ? "success" : e.status === "trialing" ? "gold" : "neutral"}>{e.status === "trialing" ? `Teste até ${data(e.trial_ends_at)}` : e.status}</Badge>,
          e.usuarios, e.processos, e.ultimo_acesso ? tempoRelativo(e.ultimo_acesso) : "—",
        ])} />}
    </Card>
  </div>
}

/* ================================================================== */
/* ASSISTENTE DE IA                                                     */

export function PaginaIA() {
  return <div className="page"><PageTitle title="DireitoGest IA" subtitle="Assistente que executa tarefas e tira dúvidas sobre o sistema" />
    <EmAtivacao titulo="A inteligência artificial está em ativação" texto="Em breve a IA vai resumir processos, sugerir prazos a partir das publicações, redigir peças com os modelos do escritório e responder dúvidas sobre o sistema." /></div>
}

