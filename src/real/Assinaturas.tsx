import { useEffect, useState } from "react"
import { Copy, FileSignature, MessageCircle, Printer } from "lucide-react"
import { Badge, Button, Input, Modal, Select } from "../components/ui"
import { dataHora, db, mensagemErro, type Linha } from "../lib/dados"
import { usePlano } from "../lib/plano"
import { aviso, PaginaLista, useEscritorio } from "./Base"
import { abrirParaImprimir } from "./Pecas"

export const STATUS_ASSINATURA: Record<string, [string, "neutral" | "gold" | "success" | "danger" | "info"]> = {
  pendente: ["Enviado", "neutral"],
  visualizado: ["Visualizado", "info"],
  assinado: ["Assinado", "success"],
  recusado: ["Recusado", "danger"],
  expirado: ["Expirado", "neutral"],
}

export const linkAssinatura = (token: string) => `${location.origin}/assinar/${token}`
const so = (t: string) => t.replace(/\D/g, "")
const mascaraDoc = (d?: string | null) => {
  const n = so(d ?? "")
  if (n.length === 11) return n.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
  if (n.length === 14) return n.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5")
  return d ?? ""
}
const esc = (t: unknown) => String(t ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)

/** Página de registro da assinatura, anexada ao fim do documento assinado. */
export function registroAssinaturaHtml(a: { nome_assinado?: string; cpf_assinado?: string; assinado_em?: string; ip?: string; user_agent?: string; hash?: string; token?: string; escritorio?: string; documento?: string }) {
  return `<div style="page-break-before:always;font-family:Arial,sans-serif;font-size:11pt;color:#172033">
  <h2 style="font-size:14pt;margin:0 0 12px">Registro de assinatura eletrônica</h2>
  <p style="margin:0 0 14px;color:#475467">Assinatura eletrônica simples, nos termos da Lei 14.063/2020 e da MP 2.200-2/2001 (art. 10, §2º), feita pelo DireitoGest.</p>
  <table style="border-collapse:collapse;width:100%">
    ${[
      ["Documento", a.documento], ["Escritório", a.escritorio], ["Assinado por", a.nome_assinado], ["CPF/CNPJ", mascaraDoc(a.cpf_assinado)],
      ["Data e hora", a.assinado_em ? new Date(a.assinado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" }) + " (horário de Brasília)" : ""],
      ["Endereço IP", a.ip], ["Navegador", a.user_agent], ["Hash SHA-256 do texto assinado", a.hash], ["Código da assinatura", a.token ? a.token.slice(0, 12) : ""],
    ].filter(([, v]) => v).map(([k, v]) => `<tr><td style="border:1px solid #E7E4DC;padding:6px 10px;width:34%;background:#FAF7F0"><strong>${esc(k)}</strong></td><td style="border:1px solid #E7E4DC;padding:6px 10px;word-break:break-all">${esc(v)}</td></tr>`).join("")}
  </table>
  <p style="margin-top:14px;color:#475467;font-size:9.5pt">O hash identifica exatamente o texto que foi assinado. Qualquer alteração no texto gera um hash diferente.</p>
</div>`
}

export function imprimirAssinado(a: Linha) {
  const conteudo = a.conteudo_assinado ?? ""
  abrirParaImprimir(`${a.documento?.nome ?? "Documento"} (assinado)`, conteudo + registroAssinaturaHtml({
    nome_assinado: a.nome_assinado, cpf_assinado: a.cpf_assinado, assinado_em: a.assinado_em, ip: a.ip, user_agent: a.user_agent,
    hash: a.hash_documento, token: a.token, escritorio: a.escritorio?.nome, documento: a.documento?.nome,
  }))
}

function mensagemWhats(nome: string, documento: string, escritorio: string, link: string) {
  return `Olá, ${nome.split(" ")[0]}! O escritório ${escritorio} enviou o documento "${documento}" para você assinar. É só abrir o link, ler e assinar com seu nome e CPF: ${link}`
}

/** Envia um documento gerado no sistema para assinatura e mostra o link para mandar ao cliente. */
export function EnviarAssinatura({ documento, onFechar }: { documento?: Linha; onFechar: (enviado?: boolean) => void }) {
  const { escritorioId, escritorio } = useEscritorio()
  const plano = usePlano()
  const [docs, setDocs] = useState<Linha[]>([])
  const [docId, setDocId] = useState(documento?.id ?? "")
  const [nome, setNome] = useState("")
  const [cpf, setCpf] = useState("")
  const [telefone, setTelefone] = useState("")
  const [dias, setDias] = useState("15")
  const [salvando, setSalvando] = useState(false)
  const [criada, setCriada] = useState<Linha | null>(null)

  useEffect(() => {
    if (documento) return
    db.from("documentos").select("id, nome, cliente_id").not("conteudo_html", "is", null).order("created_at", { ascending: false }).limit(200)
      .then(({ data }) => setDocs((data as Linha[] | null) ?? []))
  }, [documento])

  // Preenche com o cliente do documento, se houver.
  useEffect(() => {
    const clienteId = documento?.cliente_id ?? docs.find((d) => d.id === docId)?.cliente_id
    if (!clienteId) return
    db.from("clientes").select("nome, documento, whatsapp, telefone").eq("id", clienteId).single().then(({ data }) => {
      const c = data as Linha | null
      if (!c) return
      setNome((n) => n || c.nome || ""); setCpf((v) => v || c.documento || ""); setTelefone((t) => t || c.whatsapp || c.telefone || "")
    })
  }, [docId, docs, documento])

  if (plano.carregado && !plano.tem("assinatura_eletronica")) {
    const alvo = plano.planoQueLibera("assinatura_eletronica")
    return <Modal title="Enviar para assinatura" onClose={() => onFechar()}>
      <p>A assinatura eletrônica faz parte do plano {alvo ? alvo.nome.split(" ·")[0] : "Escritório"}. Veja os planos na tela Plano.</p>
    </Modal>
  }

  const nomeDoc = documento?.nome ?? docs.find((d) => d.id === docId)?.nome ?? ""
  const enviar = async () => {
    if (!docId) { aviso("Escolha o documento."); return }
    if (nome.trim().length < 3) { aviso("Informe o nome de quem vai assinar."); return }
    setSalvando(true)
    const { data, error } = await db.from("assinaturas_documento").insert({
      escritorio_id: escritorioId, documento_id: docId, signatario_nome: nome.trim(), signatario_documento: so(cpf) || null,
      expira_em: new Date(Date.now() + Number(dias) * 864e5).toISOString(),
    }).select("id, token").single()
    setSalvando(false)
    if (error || !data) { aviso(mensagemErro(error)); return }
    setCriada(data as Linha)
  }

  if (criada) {
    const link = linkAssinatura(criada.token)
    const texto = mensagemWhats(nome, nomeDoc, escritorio?.nome ?? "", link)
    const fone = so(telefone)
    const whats = `https://wa.me/${fone ? (fone.length <= 11 ? "55" + fone : fone) : ""}?text=${encodeURIComponent(texto)}`
    return <Modal title="Link de assinatura criado" onClose={() => onFechar(true)}>
      <p className="x-muted" style={{ marginBottom: 12 }}>Mande este link para {nome}. Quando assinar, você recebe um aviso no sino e o documento assinado fica na aba Assinaturas de Documentos.</p>
      <div style={{ padding: 12, borderRadius: 8, background: "var(--surface-2, rgba(127,127,127,.08))", wordBreak: "break-all", fontSize: 13 }}>{link}</div>
      <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
        <Button variant="primary" icon={<MessageCircle size={16} />} onClick={() => window.open(whats, "_blank", "noopener")}>Enviar pelo WhatsApp</Button>
        <Button icon={<Copy size={16} />} onClick={() => { navigator.clipboard?.writeText(link).then(() => aviso("Link copiado"), () => aviso("Selecione o link acima e copie")) }}>Copiar link</Button>
      </div>
    </Modal>
  }

  return <Modal title="Enviar para assinatura" onClose={() => onFechar()}>
    <div style={{ display: "grid", gap: 12 }}>
      {documento ? <p><strong>Documento:</strong> {documento.nome}</p>
        : <Select label="Documento" value={docId} onChange={setDocId}>
          <option value="">Escolha um documento gerado no sistema</option>
          {docs.map((d) => <option key={d.id} value={d.id}>{d.nome}</option>)}
        </Select>}
      {!documento && docs.length === 0 && <p className="x-muted" style={{ fontSize: 13 }}>Só documentos gerados pelo DireitoGest (procurações, contratos e peças feitas a partir dos modelos) podem ser assinados por aqui.</p>}
      <Input label="Nome de quem vai assinar" value={nome} onChange={(e) => setNome(e.target.value)} />
      <div className="auth-duo">
        <Input label="CPF ou CNPJ (recomendado)" value={cpf} onChange={(e) => setCpf(e.target.value)} />
        <Input label="WhatsApp (opcional)" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
      </div>
      <Select label="O link vale por" value={dias} onChange={setDias}>
        <option value="7">7 dias</option><option value="15">15 dias</option><option value="30">30 dias</option>
      </Select>
      <p className="x-muted" style={{ fontSize: 13 }}>Com o CPF informado, só quem digitar o mesmo CPF consegue assinar. O texto é congelado no envio: mudanças feitas depois no documento não entram na assinatura.</p>
      <div><Button variant="primary" icon={<FileSignature size={16} />} disabled={salvando} onClick={enviar}>{salvando ? "Criando link..." : "Criar link de assinatura"}</Button></div>
    </div>
  </Modal>
}

/** Aba Assinaturas da tela Documentos. */
export function ListaAssinaturas() {
  const [novo, setNovo] = useState(false)
  const [recarga, setRecarga] = useState(0)
  const cancelar = async (l: Linha) => {
    const { error } = await db.from("assinaturas_documento").update({ status: "expirado", expira_em: new Date().toISOString() }).eq("id", l.id)
    aviso(error ? mensagemErro(error) : "Link cancelado"); setRecarga((r) => r + 1)
  }
  return <>
    <PaginaLista embutido titulo="Assinaturas" tabela="assinaturas_documento" nomeItem="envio para assinatura" chaveRecarga={recarga}
      select="*, documento:documentos(nome), escritorio:escritorios(nome)"
      aoNovo={() => setNovo(true)} aoAbrir={(l) => { if (l.status === "assinado") imprimirAssinado(l) }}
      vazio={{ titulo: "Nenhum documento enviado para assinatura", texto: "Gere uma procuração ou contrato e envie o link para o cliente assinar pelo celular, com nome e CPF." }}
      filtrosRapidos={[{ rotulo: "Todos", teste: () => true }, { rotulo: "Aguardando", teste: (l) => ["pendente", "visualizado"].includes(l.status) }, { rotulo: "Assinados", teste: (l) => l.status === "assinado" }]}
      colunas={[
        { rotulo: "Documento", render: (l) => <strong>{l.documento?.nome ?? "—"}</strong>, busca: (l) => `${l.documento?.nome} ${l.signatario_nome}` },
        { rotulo: "Quem assina", render: (l) => l.status === "assinado" ? <div>{l.nome_assinado}<br /><small className="x-muted">{mascaraDoc(l.cpf_assinado)}</small></div> : l.signatario_nome },
        { rotulo: "Situação", render: (l) => { const [t, tom] = STATUS_ASSINATURA[l.status] ?? [l.status, "neutral"]; return <Badge tone={tom}>{t}</Badge> } },
        { rotulo: "Enviado", render: (l) => dataHora(l.created_at) },
        { rotulo: "Assinado", render: (l) => l.assinado_em ? dataHora(l.assinado_em) : l.status === "recusado" ? <small className="x-muted">{l.motivo_recusa ?? "Sem motivo"}</small> : "—" },
        { rotulo: "", render: (l) => <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }} onClick={(e) => e.stopPropagation()}>
          {l.status === "assinado" && <Button variant="ghost" icon={<Printer size={15} />} onClick={() => imprimirAssinado(l)}>Documento assinado</Button>}
          {["pendente", "visualizado"].includes(l.status) && <>
            <Button variant="ghost" icon={<Copy size={15} />} onClick={() => { navigator.clipboard?.writeText(linkAssinatura(l.token)).then(() => aviso("Link copiado"), () => aviso("Não foi possível copiar. Abra o envio para ver o link.")) }}>Copiar link</Button>
            <Button variant="ghost" onClick={() => cancelar(l)}>Cancelar</Button>
          </>}
        </div> },
      ]}
      campos={[]} />
    {novo && <EnviarAssinatura onFechar={(ok) => { setNovo(false); if (ok) setRecarga((r) => r + 1) }} />}
  </>
}
