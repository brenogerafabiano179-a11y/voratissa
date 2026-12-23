import { useState } from "react"
import { ArrowLeft, Mail, MessageCircle, Pencil, Phone, Plus, ShieldCheck } from "lucide-react"
import { Avatar, Badge, Button, Card, EmptyState, Input, PageTitle, Tabs } from "../components/ui"
import { data, dataHora, db, iniciais, mensagemErro, moeda, somenteDigitos, tempoRelativo, useConsulta, type Linha } from "../lib/dados"
import { aviso, Carregando, EmAtivacao, Formulario, PaginaLista, rotulos, useEscritorio, useGravar, type Campo } from "./Base"
import { camposLancamento, colunasLancamento, ListaDocumentos } from "./Trabalho"
import { Bloqueado, ComRecurso, usePlano } from "../lib/plano"
import { GerarDocumento } from "./Pecas"

/* ================================================================== */
/* CLIENTES                                                             */

export const camposCliente: Campo[] = [
  { chave: "tipo", rotulo: "Tipo", tipo: "lista", opcoes: [["PF", "Pessoa física"], ["PJ", "Pessoa jurídica"]], padrao: "PF" },
  { chave: "nome", rotulo: "Nome completo ou razão social", obrigatorio: true },
  { chave: "documento", rotulo: "CPF ou CNPJ" },
  { chave: "rg", rotulo: "RG / inscrição estadual" },
  { chave: "email", rotulo: "E-mail", tipo: "email" },
  { chave: "whatsapp", rotulo: "WhatsApp", tipo: "telefone" },
  { chave: "telefone", rotulo: "Outro telefone", tipo: "telefone" },
  { chave: "data_nascimento", rotulo: "Nascimento / fundação", tipo: "data" },
  { chave: "profissao", rotulo: "Profissão / ramo" },
  { chave: "estado_civil", rotulo: "Estado civil", tipo: "lista", opcoes: [["solteiro(a)", "Solteiro(a)"], ["casado(a)", "Casado(a)"], ["união estável", "União estável"], ["divorciado(a)", "Divorciado(a)"], ["viúvo(a)", "Viúvo(a)"]] },
  { chave: "origem", rotulo: "Como chegou ao escritório", tipo: "lista", opcoes: [["Indicação", "Indicação"], ["Google", "Google"], ["Instagram", "Instagram"], ["Site", "Site"], ["WhatsApp", "WhatsApp"], ["Outro", "Outro"]] },
  { chave: "status", rotulo: "Situação", tipo: "lista", opcoes: [["ativo", "Ativo"], ["prospect", "Em negociação"], ["inativo", "Inativo"]], padrao: "ativo" },
  { chave: "responsavel_id", rotulo: "Responsável", tipo: "ref", ref: "usuarios" },
  { chave: "observacoes", rotulo: "Observações", tipo: "area" },
]

export function Clientes({ navigate }: { navigate: (r: string) => void }) {
  const [aba, setAba] = useState("Clientes")
  return <div className="page">
    <PageTitle title="Clientes e captação" subtitle="Cadastro de clientes e funil de novos contatos" />
    <Tabs items={["Clientes", "Funil de captação"]} active={aba} onChange={setAba} />
    {aba === "Clientes" && <PaginaLista embutido titulo="Clientes" tabela="clientes" select="*, processos(count)" ordem={{ coluna: "nome", asc: true }} nomeItem="cliente"
      vazio={{ titulo: "Nenhum cliente cadastrado", texto: "Cadastre seus clientes para ligar processos, documentos, cobranças e o portal a cada um deles." }}
      filtrosRapidos={[{ rotulo: "Todos", teste: () => true }, { rotulo: "Ativos", teste: (l) => l.status === "ativo" }, { rotulo: "Em negociação", teste: (l) => l.status === "prospect" }, { rotulo: "Inativos", teste: (l) => l.status === "inativo" }]}
      aoAbrir={(l) => navigate(`cliente/${l.id}`)}
      acoes={<Button onClick={() => navigate("importar")}>Importar planilha</Button>}
      colunas={[
        { rotulo: "Cliente", render: (l) => <div className="client-cell" style={{ display: "flex", alignItems: "center", gap: 10 }}><Avatar initials={iniciais(l.nome)} small /><div><strong>{l.nome}</strong><br /><small className="x-muted">{l.email ?? l.whatsapp ?? ""}</small></div></div>, busca: (l) => `${l.nome} ${l.email ?? ""} ${l.documento_digitos ?? ""}` },
        { rotulo: "Documento", render: (l) => l.documento ?? "—" },
        { rotulo: "Tipo", render: (l) => l.tipo === "PJ" ? "Pessoa jurídica" : "Pessoa física" },
        { rotulo: "Processos", render: (l) => l.processos?.[0]?.count ?? 0 },
        { rotulo: "Situação", render: (l) => <Badge tone={l.status === "ativo" ? "success" : l.status === "prospect" ? "gold" : "neutral"}>{l.status === "prospect" ? "Em negociação" : l.status}</Badge> },
      ]}
      campos={camposCliente} />}
    {aba === "Funil de captação" && <Funil />}
  </div>
}

export function FichaCliente({ id, navigate }: { id: string; navigate: (r: string) => void }) {
  const [aba, setAba] = useState("Dados")
  const [editar, setEditar] = useState(false)
  const [gerar, setGerar] = useState(false)
  const gravar = useGravar("clientes")
  const cli = useConsulta<Linha>(() => db.from("clientes").select("*").eq("id", id).maybeSingle(), [id])
  if (cli.carregando) return <div className="page"><Carregando /></div>
  const c = cli.dados
  if (!c) return <div className="page"><EmptyState title="Cliente não encontrado" text="Ele pode ter sido removido." action={<Button onClick={() => navigate("clientes")}>Voltar</Button>} /></div>
  const filtro = (q: any) => q.eq("cliente_id", id) // eslint-disable-line @typescript-eslint/no-explicit-any
  const wa = c.whatsapp ? `https://wa.me/55${somenteDigitos(c.whatsapp).replace(/^55/, "")}` : ""
  return <div className="page">
    <button className="text-link" onClick={() => navigate("clientes")} style={{ display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 12 }}><ArrowLeft size={16} />Clientes</button>
    <div className="client-profile"><Avatar initials={iniciais(c.nome)} /><div><Badge tone={c.status === "ativo" ? "success" : "neutral"}>{c.status === "prospect" ? "Em negociação" : `Cliente ${c.status}`}</Badge><h1>{c.nome}</h1><p>{c.documento ?? "Sem documento"} · Cliente desde {data(c.created_at)}</p></div>
      {wa && <a className="btn btn-secondary" href={wa} target="_blank" rel="noreferrer"><MessageCircle size={17} />WhatsApp</a>}
      <Button onClick={() => setGerar(true)}>Gerar documento</Button>
      <Button variant="primary" icon={<Pencil size={16} />} onClick={() => setEditar(true)}>Editar</Button></div>
    {gerar && <GerarDocumento clienteId={id} onFechar={() => setGerar(false)} />}
    <Tabs items={["Dados", "Processos", "Financeiro", "Documentos"]} active={aba} onChange={setAba} />
    {aba === "Dados" && <Card><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 16 }}>{[
      ["Tipo", c.tipo === "PJ" ? "Pessoa jurídica" : "Pessoa física"], ["CPF/CNPJ", c.documento], ["RG / IE", c.rg], ["E-mail", c.email], ["WhatsApp", c.whatsapp], ["Telefone", c.telefone],
      ["Nascimento", c.data_nascimento ? data(c.data_nascimento) : null], ["Profissão", c.profissao], ["Estado civil", c.estado_civil], ["Origem", c.origem],
    ].map(([k, v]) => <div key={String(k)}><small className="x-muted">{k}</small><p><strong>{v || "—"}</strong></p></div>)}</div>
      {c.observacoes && <p style={{ marginTop: 16, whiteSpace: "pre-wrap" }}>{c.observacoes}</p>}
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>{c.email && <a className="btn btn-ghost" href={`mailto:${c.email}`}><Mail size={16} />Enviar e-mail</a>}{c.telefone && <a className="btn btn-ghost" href={`tel:${c.telefone}`}><Phone size={16} />Ligar</a>}</div>
    </Card>}
    {aba === "Processos" && <PaginaLista embutido titulo="Processos do cliente" tabela="processos" filtro={filtro} nomeItem="processo" aoNovo={() => navigate("novo-processo")} aoAbrir={(l) => navigate(`processo/${l.id}`)}
      vazio={{ titulo: "Nenhum processo deste cliente", texto: "Cadastre um processo e escolha este cliente." }}
      colunas={[{ rotulo: "Processo", render: (l) => l.numero_cnj ?? l.titulo ?? "Sem número" }, { rotulo: "Parte contrária", render: (l) => l.parte_contraria ?? "—" }, { rotulo: "Área", render: (l) => l.area ?? "—" }, { rotulo: "Situação", render: (l) => l.status }]} campos={[]} />}
    {aba === "Financeiro" && <PaginaLista embutido titulo="Lançamentos do cliente" tabela="lancamentos" filtro={filtro} ordem={{ coluna: "vencimento" }} nomeItem="lançamento" extrasGravar={() => ({ cliente_id: id })}
      vazio={{ titulo: "Nenhum lançamento", texto: "Honorários e despesas deste cliente aparecem aqui." }} colunas={colunasLancamento} campos={camposLancamento.filter((x) => x.chave !== "cliente_id")} />}
    {aba === "Documentos" && <ListaDocumentos embutido filtro={filtro} extras={() => ({ cliente_id: id })} />}
    {editar && <Formulario titulo="Editar cliente" campos={camposCliente} inicial={c} onFechar={() => setEditar(false)}
      onSalvar={async (v) => { await gravar.atualizar(id, v); aviso("Cliente atualizado"); await cli.recarregar() }}
      onExcluir={async () => { await gravar.excluir(id); aviso("Cliente excluído"); navigate("clientes") }} />}
  </div>
}

/* ================================================================== */
/* FUNIL DE CAPTAÇÃO                                                    */

const camposLead: Campo[] = [
  { chave: "nome", rotulo: "Nome", obrigatorio: true },
  { chave: "etapa_id", rotulo: "Etapa", tipo: "ref", ref: "funil_etapas" },
  { chave: "telefone", rotulo: "WhatsApp / telefone", tipo: "telefone" },
  { chave: "email", rotulo: "E-mail", tipo: "email" },
  { chave: "area", rotulo: "Área", tipo: "lista", opcoes: rotulos.areas },
  { chave: "urgencia", rotulo: "Urgência", tipo: "lista", opcoes: [["baixa", "Baixa"], ["media", "Média"], ["alta", "Alta"]] },
  { chave: "origem", rotulo: "Origem", tipo: "lista", opcoes: [["Indicação", "Indicação"], ["Google", "Google"], ["Instagram", "Instagram"], ["Site", "Site"], ["WhatsApp", "WhatsApp"], ["Outro", "Outro"]] },
  { chave: "valor_estimado", rotulo: "Honorários estimados", tipo: "moeda" },
  { chave: "assunto", rotulo: "Resumo do caso", tipo: "area" },
]

function Funil() {
  const { escritorioId, usuarioId } = useEscritorio()
  const etapas = useConsulta<Linha[]>(() => db.from("funil_etapas").select("*, funil:funis(padrao)").order("posicao"), [])
  const leads = useConsulta<Linha[]>(() => db.from("leads").select("*").order("created_at", { ascending: false }), [])
  const [editando, setEditando] = useState<Linha | null | undefined>(undefined)
  const gravar = useGravar("leads")
  const funilId = etapas.dados?.[0]?.funil_id
  const mover = async (l: Linha, etapaId: string) => {
    const { error } = await db.from("leads").update({ etapa_id: etapaId }).eq("id", l.id)
    if (error) aviso(mensagemErro(error)); else await leads.recarregar()
  }
  const virarCliente = async (l: Linha) => {
    const { data: novo, error } = await db.from("clientes").insert({ escritorio_id: escritorioId, nome: l.nome, email: l.email, whatsapp: l.telefone, origem: l.origem, responsavel_id: usuarioId, status: "ativo" }).select("id").single()
    if (error) { aviso(mensagemErro(error)); return }
    const ganho = etapas.dados?.find((e) => e.ganho)
    await db.from("leads").update({ cliente_id: novo.id, ...(ganho ? { etapa_id: ganho.id } : {}) }).eq("id", l.id)
    aviso("Contato convertido em cliente"); setEditando(undefined); await leads.recarregar()
  }
  if (etapas.carregando || leads.carregando) return <Carregando />
  return <>
    <Card className="compliance-note" style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 14 }}><ShieldCheck size={20} /><div><strong>Captação em conformidade com o Provimento 205/2021 da OAB</strong><p className="x-muted">Registre a origem de cada contato. Evite promessa de resultado e abordagem mercantil.</p></div><Button variant="primary" icon={<Plus size={16} />} onClick={() => setEditando(null)}>Novo contato</Button></Card>
    <div className="lead-board" style={{ gridTemplateColumns: `repeat(${Math.max(1, etapas.dados?.length ?? 1)}, minmax(220px,1fr))` }}>{(etapas.dados ?? []).map((e) => {
      const itens = (leads.dados ?? []).filter((l) => l.etapa_id === e.id || (!l.etapa_id && e.posicao === etapas.dados![0].posicao))
      return <div key={e.id} onDragOver={(ev) => ev.preventDefault()} onDrop={(ev) => { const l = leads.dados?.find((x) => x.id === ev.dataTransfer.getData("id")); if (l) mover(l, e.id) }}>
        <div className="task-col-head" style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}><strong>{e.nome}</strong><Badge tone="neutral">{itens.length}</Badge></div>
        {itens.map((l) => <Card key={l.id} onClick={() => setEditando(l)}><div draggable onDragStart={(ev) => ev.dataTransfer.setData("id", l.id)}><strong>{l.nome}</strong><br /><small className="x-muted">{l.area ?? "Área não informada"}{l.valor_estimado ? ` · ${moeda(l.valor_estimado)}` : ""}</small>{l.cliente_id && <><br /><Badge tone="success">Virou cliente</Badge></>}</div></Card>)}
        {itens.length === 0 && <p className="x-muted" style={{ fontSize: 12, padding: 8 }}>Arraste contatos para cá</p>}
      </div>
    })}</div>
    {editando !== undefined && <Formulario titulo={editando ? "Contato" : "Novo contato"} campos={camposLead} inicial={editando ?? { etapa_id: etapas.dados?.[0]?.id }} onFechar={() => setEditando(undefined)}
      onSalvar={async (v) => { if (editando) await gravar.atualizar(editando.id, v); else await gravar.criar({ ...v, funil_id: funilId, responsavel_id: usuarioId }); aviso("Contato salvo"); await leads.recarregar() }}
      onExcluir={editando ? async () => { await gravar.excluir(editando.id); aviso("Contato removido"); await leads.recarregar() } : undefined}>
      {editando && !editando.cliente_id && <div style={{ marginTop: 14 }}><Button onClick={() => virarCliente(editando)}>Fechou contrato: transformar em cliente</Button></div>}
    </Formulario>}
  </>
}

/* ================================================================== */
/* ATENDIMENTO, PORTAL E REUNIÕES                                       */

export function Atendimento({ navigate }: { navigate: (r: string) => void }) {
  const plano = usePlano()
  if (!plano.tem("whatsapp")) return <div className="page"><PageTitle title="Atendimento" subtitle="Central de conversas com clientes por WhatsApp e e-mail" /><Bloqueado recurso="whatsapp" navigate={navigate} /></div>
  return <AtendimentoLiberado />
}
function AtendimentoLiberado() {
  const conversas = useConsulta<Linha[]>(() => db.from("conversas").select("*, cliente:clientes(nome)").order("ultima_mensagem_em", { ascending: false, nullsFirst: false }).limit(200), [])
  const integ = useConsulta<Linha[]>(() => db.from("integracoes").select("tipo, status").in("tipo", ["whatsapp", "email"]), [])
  const conectados = (integ.dados ?? []).filter((i) => i.status === "conectado").map((i) => i.tipo)
  return <div className="page">
    <PageTitle title="Atendimento" subtitle={conectados.length ? `Conectado: ${conectados.join(" e ")}` : "Central de conversas com clientes por WhatsApp e e-mail"} />
    {conversas.carregando ? <Carregando /> : (conversas.dados ?? []).length === 0
      ? <EmAtivacao titulo="Nenhum canal conectado ainda" texto="A conexão do WhatsApp e do e-mail do escritório está em ativação. Quando estiver pronta, todas as conversas com clientes chegam aqui, ligadas ao cliente e ao processo." />
      : <Card><PaginaListaConversas linhas={conversas.dados!} /></Card>}
  </div>
}
function PaginaListaConversas({ linhas }: { linhas: Linha[] }) {
  return <div className="notification-list">{linhas.map((c) => <button key={c.id}><span className="notif-icon info"><MessageCircle size={16} /></span><span><strong>{c.cliente?.nome ?? c.contato_nome ?? c.contato_endereco}</strong><small>{c.ultima_mensagem ?? ""} · {dataHora(c.ultima_mensagem_em)}</small></span>{c.nao_lidas > 0 && <Badge tone="gold">{c.nao_lidas}</Badge>}</button>)}</div>
}

export function Portal({ navigate }: { navigate: (r: string) => void }) {
  return <div className="page"><PageTitle title="Portal do Cliente" subtitle="Acompanhamento online do caso pelo cliente" /><ComRecurso recurso="portal" navigate={navigate}><PortalLiberado /></ComRecurso></div>
}
function PortalLiberado() {
  const { escritorio } = useEscritorio()
  const clientes = useConsulta<Linha[]>(() => db.from("clientes").select("id, nome, portal_ativo, portal_token, portal_link_em, portal_ultimo_acesso, whatsapp, telefone").order("nome"), [])
  const docs = useConsulta<number>(async () => { const r = await db.from("documentos").select("id", { count: "exact", head: true }).eq("visivel_cliente", true); return { data: r.count ?? 0, error: r.error } }, [])
  const [busca, setBusca] = useState("")
  const lista = (clientes.dados ?? []).filter((c) => !busca.trim() || String(c.nome).toLowerCase().includes(busca.trim().toLowerCase()))
  const comLink = (clientes.dados ?? []).filter((c) => c.portal_ativo && c.portal_token)
  const acessos7 = comLink.filter((c) => c.portal_ultimo_acesso && Date.now() - new Date(c.portal_ultimo_acesso).getTime() < 7 * 864e5).length
  const link = (t: string) => `${location.origin}/portal/${t}`
  // Copiar nunca pode travar a tela: se o navegador não deixar, o link continua visível para copiar à mão.
  const copiar = (texto: string, msg: string) => { navigator.clipboard?.writeText(texto).then(() => aviso(msg), () => aviso("Link pronto. Use Copiar link ou Enviar pelo WhatsApp.")) }
  const gerar = async (c: Linha) => {
    const { data, error } = await (db as any).rpc("gerar_link_portal", { p_cliente_id: c.id }) // eslint-disable-line @typescript-eslint/no-explicit-any
    if (error) { aviso(mensagemErro(error)); return }
    await clientes.recarregar()
    copiar(link(data as string), c.portal_token ? "Novo link criado e copiado. O link anterior parou de funcionar." : "Link criado e copiado")
  }
  const revogar = async (c: Linha) => {
    const { error } = await (db as any).rpc("revogar_link_portal", { p_cliente_id: c.id }) // eslint-disable-line @typescript-eslint/no-explicit-any
    aviso(error ? mensagemErro(error) : "Acesso ao portal desativado"); await clientes.recarregar()
  }
  const whats = (c: Linha) => {
    const fone = String(c.whatsapp ?? c.telefone ?? "").replace(/\D/g, "")
    const texto = `Olá, ${String(c.nome).split(" ")[0]}! Agora você pode acompanhar seu processo com o escritório ${escritorio?.nome ?? ""} pelo celular: andamentos, audiências e documentos. É só abrir este link (ele é pessoal, não compartilhe): ${link(c.portal_token)}`
    window.open(`https://wa.me/${fone ? (fone.length <= 11 ? "55" + fone : fone) : ""}?text=${encodeURIComponent(texto)}`, "_blank", "noopener")
  }
  return <div>
    <p className="x-muted" style={{ marginBottom: 14 }}>Crie um link pessoal para cada cliente acompanhar o caso pelo celular, sem precisar de senha: processos, andamentos, próximas audiências, documentos marcados como visíveis ao cliente e pagamentos em aberto. Processos sigilosos não aparecem.</p>
    <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
      <Card className="kpi-card"><span>Clientes com link</span><strong>{comLink.length}</strong><small>de {(clientes.dados ?? []).length} cadastrados</small></Card>
      <Card className="kpi-card"><span>Acessaram nos últimos 7 dias</span><strong>{acessos7}</strong><small>clientes que abriram o portal</small></Card>
      <Card className="kpi-card"><span>Documentos visíveis</span><strong>{docs.dados ?? 0}</strong><small>Marque "Visível no portal" no documento</small></Card>
    </div>
    <Card>
      <div style={{ marginBottom: 12 }}><Input placeholder="Buscar cliente..." value={busca} onChange={(e) => setBusca(e.target.value)} aria-label="Buscar cliente" /></div>
      {clientes.carregando ? <Carregando /> : lista.length === 0
        ? <EmptyState title="Nenhum cliente encontrado" text="Cadastre clientes para criar o link do portal." />
        : lista.map((c) => { const ativo = c.portal_ativo && c.portal_token; return <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderTop: "1px solid var(--border)", flexWrap: "wrap" }}>
          <Avatar initials={iniciais(c.nome)} small />
          <span style={{ flex: 1, minWidth: 200 }}><strong>{c.nome}</strong><br /><small className="x-muted">{ativo ? (c.portal_ultimo_acesso ? `Último acesso ${tempoRelativo(c.portal_ultimo_acesso)}` : "Link criado, ainda não acessou") : "Sem acesso ao portal"}</small></span>
          {ativo ? <>
            <Button variant="primary" onClick={() => whats(c)}>Enviar pelo WhatsApp</Button>
            <Button onClick={() => copiar(link(c.portal_token), "Link copiado")}>Copiar link</Button>
            <Button variant="ghost" onClick={() => gerar(c)}>Trocar link</Button>
            <Button variant="ghost" onClick={() => revogar(c)}>Desativar</Button>
          </> : <Button onClick={() => gerar(c)}>Criar link do portal</Button>}
        </div> })}
    </Card>
  </div>
}

export function Reunioes() {
  const { usuarioId } = useEscritorio()
  return <PaginaLista titulo="Reuniões" subtitulo="Registre reuniões com clientes e a ata do que foi combinado. A transcrição automática por IA está em ativação." tabela="reunioes" select="*, cliente:clientes(nome), processo:processos(numero_cnj)" ordem={{ coluna: "data" }} nomeItem="reunião"
    extrasGravar={() => ({ criado_por: usuarioId, status: "pronta" })}
    vazio={{ titulo: "Nenhuma reunião registrada", texto: "Guarde a ata de cada reunião com o cliente, ligada ao processo." }}
    colunas={[{ rotulo: "Data", render: (l) => dataHora(l.data) }, { rotulo: "Reunião", render: (l) => l.titulo, busca: (l) => `${l.titulo} ${l.ata ?? ""}` }, { rotulo: "Cliente", render: (l) => l.cliente?.nome ?? "—" }, { rotulo: "Processo", render: (l) => l.processo?.numero_cnj ?? "—" }]}
    campos={[{ chave: "titulo", rotulo: "Assunto", obrigatorio: true, largo: true }, { chave: "data", rotulo: "Data e hora", tipo: "datahora", obrigatorio: true }, { chave: "cliente_id", rotulo: "Cliente", tipo: "ref", ref: "clientes" }, { chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos" }, { chave: "ata", rotulo: "Ata / o que foi combinado", tipo: "area" }]} />
}
