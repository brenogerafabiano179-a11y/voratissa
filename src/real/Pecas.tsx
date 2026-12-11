import { useEffect, useMemo, useState } from "react"
import { Download, FileText, Printer, Save } from "lucide-react"
import { Button, Modal, Select } from "../components/ui"
import { db, data, mensagemErro, moeda, type Linha } from "../lib/dados"
import { aviso, useEscritorio, useOpcoes } from "./Base"

/** Variáveis que os modelos podem usar, com a explicação mostrada ao advogado. */
export const VARIAVEIS: [string, string][] = [
  ["cliente.nome", "Nome do cliente"], ["cliente.documento", "CPF ou CNPJ"], ["cliente.rg", "RG"], ["cliente.estado_civil", "Estado civil"],
  ["cliente.profissao", "Profissão"], ["cliente.email", "E-mail"], ["cliente.telefone", "WhatsApp ou telefone"], ["cliente.endereco", "Endereço completo"],
  ["cliente.nascimento", "Data de nascimento"],
  ["processo.numero", "Número do processo"], ["processo.titulo", "Título ou ação"], ["processo.parte_contraria", "Parte contrária"],
  ["processo.vara", "Vara"], ["processo.comarca", "Comarca"], ["processo.uf", "UF"], ["processo.tribunal", "Tribunal"],
  ["processo.valor_causa", "Valor da causa"], ["processo.area", "Área"],
  ["advogado.nome", "Seu nome"], ["advogado.oab", "Sua OAB"],
  ["escritorio.nome", "Nome do escritório"], ["escritorio.cnpj", "CNPJ do escritório"], ["escritorio.cidade", "Cidade do escritório"],
  ["escritorio.uf", "UF do escritório"], ["escritorio.telefone", "Telefone do escritório"], ["escritorio.email", "E-mail do escritório"],
  ["data.hoje", "Data de hoje por extenso"], ["data.hoje_curta", "Data de hoje (dd/mm/aaaa)"],
]

const endereco = (e: Linha | null | undefined) => {
  if (!e) return ""
  if (typeof e === "string") return e
  const cidade = [e.cidade, e.uf].filter(Boolean).join("/")
  return [e.logradouro, e.numero, e.bairro, cidade, e.cep ? `CEP ${e.cep}` : ""].filter(Boolean).join(", ")
}

function valores(cliente: Linha | null, processo: Linha | null, escritorio: Linha | null, eu: Linha | null): Record<string, string> {
  const hoje = new Date()
  return {
    "cliente.nome": cliente?.nome ?? "", "cliente.documento": cliente?.documento ?? "", "cliente.rg": cliente?.rg ?? "",
    "cliente.estado_civil": cliente?.estado_civil ?? "", "cliente.profissao": cliente?.profissao ?? "", "cliente.email": cliente?.email ?? "",
    "cliente.telefone": cliente?.whatsapp ?? cliente?.telefone ?? "", "cliente.endereco": endereco(cliente?.endereco),
    "cliente.nascimento": cliente?.data_nascimento ? data(cliente.data_nascimento) : "",
    "processo.numero": processo?.numero_cnj ?? "", "processo.titulo": processo?.titulo ?? "", "processo.parte_contraria": processo?.parte_contraria ?? "",
    "processo.vara": processo?.vara ?? "", "processo.comarca": processo?.comarca ?? "", "processo.uf": processo?.uf ?? "",
    "processo.tribunal": processo?.tribunal ?? "", "processo.valor_causa": processo?.valor_causa != null ? moeda(processo.valor_causa) : "", "processo.area": processo?.area ?? "",
    "advogado.nome": eu?.nome ?? "", "advogado.oab": eu?.oab_numero ? `OAB/${eu.oab_uf ?? ""} nº ${eu.oab_numero}` : "",
    "escritorio.nome": escritorio?.nome ?? "", "escritorio.cnpj": escritorio?.cnpj ?? "", "escritorio.cidade": escritorio?.cidade ?? "",
    "escritorio.uf": escritorio?.uf ?? "", "escritorio.telefone": escritorio?.telefone ?? "", "escritorio.email": escritorio?.email ?? "",
    "data.hoje": hoje.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" }), "data.hoje_curta": hoje.toLocaleDateString("pt-BR"),
  }
}

/** Troca cada {{variavel}} pelo valor. O que estiver vazio vira uma linha para preencher à mão. */
export function preencher(texto: string, v: Record<string, string>) {
  const faltando = new Set<string>()
  const saida = texto.replace(/\{\{\s*([\w.]+)\s*\}\}/g, (_, chave: string) => {
    const val = v[chave]
    if (val) return val
    faltando.add(VARIAVEIS.find(([k]) => k === chave)?.[1] ?? chave)
    return "__________"
  })
  return { saida, faltando: [...faltando] }
}

const paraTexto = (html: string) => /<\w+[^>]*>/.test(html)
  ? html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>\s*/gi, "\n\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  : html
const escapar = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
export const textoParaHtml = (t: string) => t.trim().split(/\n{2,}/).map((p) => `<p>${escapar(p).replace(/\n/g, "<br>")}</p>`).join("\n")

export function paginaImprimivel(titulo: string, html: string) {
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>${escapar(titulo)}</title>
<style>@page{size:A4;margin:2.5cm 3cm 2.5cm 3cm}body{font-family:"Times New Roman",Times,serif;font-size:12pt;line-height:1.5;color:#000;max-width:16cm;margin:2cm auto}p{margin:0 0 12pt;text-align:justify}p:first-child{text-align:center;font-weight:bold}</style>
</head><body>${html}</body></html>`
}
export function abrirParaImprimir(titulo: string, html: string) {
  const w = window.open("", "_blank")
  if (!w) { aviso("O navegador bloqueou a nova janela. Libere pop-ups para este site."); return }
  w.document.write(paginaImprimivel(titulo, html)); w.document.close(); w.focus(); setTimeout(() => w.print(), 300)
}
export function baixarWord(titulo: string, html: string) {
  const blob = new Blob(["﻿" + paginaImprimivel(titulo, html)], { type: "application/msword" })
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob)
  a.download = `${titulo.replace(/[^\p{L}\p{N} _-]+/gu, "").trim() || "documento"}.doc`; a.click(); URL.revokeObjectURL(a.href)
}

export function GerarDocumento({ modeloId, processoId, clienteId, onFechar }: { modeloId?: string; processoId?: string; clienteId?: string; onFechar: () => void }) {
  const { escritorioId, usuarioId, escritorio, eu } = useEscritorio()
  const [modelos, setModelos] = useState<Linha[]>([])
  const [modelo, setModelo] = useState(modeloId ?? "")
  const [cliente, setCliente] = useState(clienteId ?? "")
  const [processo, setProcesso] = useState(processoId ?? "")
  const [dadosCli, setDadosCli] = useState<Linha | null>(null)
  const [dadosProc, setDadosProc] = useState<Linha | null>(null)
  const [texto, setTexto] = useState("")
  const [editado, setEditado] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const clientes = useOpcoes("clientes")
  const processos = useOpcoes("processos")

  useEffect(() => { db.from("modelos_documento").select("*").order("nome").then(({ data: d }) => setModelos((d as Linha[] | null) ?? [])) }, [])
  useEffect(() => {
    if (!processo) { setDadosProc(null); return }
    db.from("processos").select("*").eq("id", processo).maybeSingle().then(({ data: d }) => {
      setDadosProc(d as Linha | null)
      if (d && (d as Linha).cliente_id && !cliente) setCliente((d as Linha).cliente_id)
    })
  }, [processo]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!cliente) { setDadosCli(null); return }
    db.from("clientes").select("*").eq("id", cliente).maybeSingle().then(({ data: d }) => setDadosCli(d as Linha | null))
  }, [cliente])

  const m = modelos.find((x) => x.id === modelo) ?? null
  const resultado = useMemo(() => m ? preencher(paraTexto(m.conteudo_html), valores(dadosCli, dadosProc, escritorio as Linha | null, eu as Linha | null)) : { saida: "", faltando: [] as string[] }, [m, dadosCli, dadosProc, escritorio, eu])
  useEffect(() => { if (!editado) setTexto(resultado.saida) }, [resultado.saida, editado])

  const titulo = m ? `${m.nome}${dadosCli?.nome ? ` - ${dadosCli.nome}` : ""}` : "Documento"
  const salvar = async () => {
    if (!texto.trim()) return
    setSalvando(true)
    const tipo = /procura/i.test(m?.categoria ?? "") ? "procuracao" : /contrato/i.test(m?.categoria ?? "") ? "contrato" : "peca"
    const { error } = await db.from("documentos").insert({ escritorio_id: escritorioId, nome: titulo, tipo, conteudo_html: textoParaHtml(texto), processo_id: processo || null, cliente_id: cliente || null, criado_por: usuarioId, status_revisao: "rascunho" })
    if (!error && m?.escritorio_id) await db.from("modelos_documento").update({ usos: (m.usos ?? 0) + 1 }).eq("id", m.id)
    setSalvando(false)
    if (error) { aviso(mensagemErro(error)); return }
    aviso("Documento salvo em Documentos"); onFechar()
  }

  return <Modal title="Gerar documento a partir de um modelo" onClose={onFechar} wide>
    <div className="modal-body">
      <div className="form-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        <Select label="Modelo *" value={modelo} onChange={(v) => { setModelo(v); setEditado(false) }}><option value="">Selecione</option>{modelos.map((x) => <option key={x.id} value={x.id}>{x.nome}{x.escritorio_id ? "" : " (padrão)"}</option>)}</Select>
        <Select label="Processo" value={processo} onChange={(v) => { setProcesso(v); setEditado(false) }}><option value="">Nenhum</option>{processos.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}</Select>
        <Select label="Cliente" value={cliente} onChange={(v) => { setCliente(v); setEditado(false) }}><option value="">Nenhum</option>{clientes.map((o) => <option key={o.valor} value={o.valor}>{o.rotulo}</option>)}</Select>
      </div>
      {!m ? <p className="x-muted" style={{ marginTop: 16 }}><FileText size={15} style={{ verticalAlign: -3 }} /> Escolha um modelo. Os dados do cliente, do processo, do escritório e os seus entram sozinhos no texto.</p> : <>
        {resultado.faltando.length > 0 && <p className="x-muted" style={{ marginTop: 14, fontSize: 13 }}>Ficaram em branco (preencha no texto ou no cadastro): {resultado.faltando.join(", ")}.</p>}
        <label className="field" style={{ marginTop: 12 }}><span>Texto do documento (pode editar antes de salvar)</span>
          <textarea value={texto} onChange={(e) => { setTexto(e.target.value); setEditado(true) }} rows={16} style={{ fontFamily: "'Times New Roman', serif", fontSize: 15, lineHeight: 1.5 }} /></label>
      </>}
    </div>
    <div className="modal-actions">
      <div style={{ display: "flex", gap: 8 }}>
        <Button icon={<Printer size={16} />} onClick={() => abrirParaImprimir(titulo, textoParaHtml(texto))} disabled={!texto}>Imprimir ou PDF</Button>
        <Button icon={<Download size={16} />} onClick={() => baixarWord(titulo, textoParaHtml(texto))} disabled={!texto}>Baixar Word</Button>
      </div>
      <Button variant="primary" icon={<Save size={16} />} onClick={salvar} disabled={!texto || salvando}>{salvando ? "Salvando..." : "Salvar em Documentos"}</Button>
    </div>
  </Modal>
}
