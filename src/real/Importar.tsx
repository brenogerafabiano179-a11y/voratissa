import { useMemo, useState } from "react"
import { Download, FileSpreadsheet, Upload } from "lucide-react"
import { Badge, Button, Card, PageTitle, SectionHeading, Select, Table, Tabs } from "../components/ui"
import { db, formatarCnj, mensagemErro, somenteDigitos, type Linha } from "../lib/dados"
import { aviso, useEscritorio } from "./Base"

/* ------------------------------------------------------------------ */
/* Campos que a planilha pode preencher, com os nomes de coluna comuns  */

type Destino = { chave: string; rotulo: string; obrigatorio?: boolean; sinonimos: string[] }

const CAMPOS_CLIENTE: Destino[] = [
  { chave: "nome", rotulo: "Nome ou razão social", obrigatorio: true, sinonimos: ["nome", "cliente", "nome completo", "razao social", "nome do cliente"] },
  { chave: "documento", rotulo: "CPF ou CNPJ", sinonimos: ["cpf", "cnpj", "cpf/cnpj", "documento", "cpf cnpj"] },
  { chave: "rg", rotulo: "RG", sinonimos: ["rg", "identidade", "inscricao estadual"] },
  { chave: "email", rotulo: "E-mail", sinonimos: ["email", "e-mail", "e mail"] },
  { chave: "whatsapp", rotulo: "WhatsApp / celular", sinonimos: ["whatsapp", "celular", "telefone celular", "fone", "telefone"] },
  { chave: "telefone", rotulo: "Outro telefone", sinonimos: ["telefone fixo", "outro telefone", "telefone 2"] },
  { chave: "data_nascimento", rotulo: "Data de nascimento", sinonimos: ["nascimento", "data de nascimento", "data nascimento", "dt nascimento"] },
  { chave: "profissao", rotulo: "Profissão", sinonimos: ["profissao", "ocupacao"] },
  { chave: "estado_civil", rotulo: "Estado civil", sinonimos: ["estado civil"] },
  { chave: "endereco", rotulo: "Endereço", sinonimos: ["endereco", "logradouro", "rua"] },
  { chave: "cidade", rotulo: "Cidade", sinonimos: ["cidade", "municipio"] },
  { chave: "uf", rotulo: "UF", sinonimos: ["uf", "estado"] },
  { chave: "cep", rotulo: "CEP", sinonimos: ["cep"] },
  { chave: "origem", rotulo: "Origem", sinonimos: ["origem", "como conheceu", "indicacao"] },
  { chave: "observacoes", rotulo: "Observações", sinonimos: ["observacoes", "observacao", "obs", "anotacoes"] },
]

const CAMPOS_PROCESSO: Destino[] = [
  { chave: "numero_cnj", rotulo: "Número do processo", sinonimos: ["numero", "numero do processo", "processo", "numero cnj", "n processo", "nº processo", "autos"] },
  { chave: "titulo", rotulo: "Título ou ação", sinonimos: ["titulo", "acao", "tipo de acao", "assunto", "objeto"] },
  { chave: "cliente", rotulo: "Cliente (nome)", sinonimos: ["cliente", "nome do cliente", "autor", "requerente", "contratante"] },
  { chave: "cliente_documento", rotulo: "CPF/CNPJ do cliente", sinonimos: ["cpf do cliente", "cnpj do cliente", "documento do cliente", "cpf", "cnpj"] },
  { chave: "parte_contraria", rotulo: "Parte contrária", sinonimos: ["parte contraria", "reu", "requerido", "contra", "adverso", "parte adversa"] },
  { chave: "area", rotulo: "Área", sinonimos: ["area", "ramo", "materia"] },
  { chave: "fase", rotulo: "Fase", sinonimos: ["fase", "instancia"] },
  { chave: "tribunal", rotulo: "Tribunal", sinonimos: ["tribunal", "orgao"] },
  { chave: "vara", rotulo: "Vara", sinonimos: ["vara", "juizo", "orgao julgador"] },
  { chave: "comarca", rotulo: "Comarca", sinonimos: ["comarca", "cidade", "foro"] },
  { chave: "uf", rotulo: "UF", sinonimos: ["uf", "estado"] },
  { chave: "valor_causa", rotulo: "Valor da causa", sinonimos: ["valor da causa", "valor", "valor causa"] },
  { chave: "data_distribuicao", rotulo: "Data de distribuição", sinonimos: ["distribuicao", "data de distribuicao", "data distribuicao", "data de ajuizamento", "ajuizamento"] },
  { chave: "status", rotulo: "Situação", sinonimos: ["situacao", "status"] },
]

const MODELOS: Record<string, string> = {
  clientes: "Nome;CPF/CNPJ;E-mail;WhatsApp;Data de nascimento;Profissão;Cidade;UF;Observações\nMaria da Silva;123.456.789-00;maria@email.com;(27) 99999-0000;15/03/1985;Professora;Vitória;ES;Indicada por João\n",
  processos: "Número do processo;Cliente;CPF do cliente;Parte contrária;Área;Tribunal;Vara;Comarca;UF;Valor da causa;Data de distribuição;Situação\n0001234-56.2025.8.08.0024;Maria da Silva;123.456.789-00;Banco Exemplo S.A.;Consumidor;TJES;1ª Vara Cível;Vitória;ES;15.000,00;10/02/2025;Ativo\n",
}

/* ------------------------------------------------------------------ */
/* Leitura e conversão                                                  */

const normalizar = (s: unknown) => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9/ ]+/g, " ").replace(/\s+/g, " ").trim()

async function lerArquivo(arquivo: File): Promise<string[][]> {
  const nome = arquivo.name.toLowerCase()
  if (nome.endsWith(".xlsx")) {
    const { readSheet } = await import("read-excel-file/browser")
    const linhas = (await readSheet(arquivo)) as unknown[][]
    return linhas.map((l) => l.map((c) => (c instanceof Date ? c.toISOString().slice(0, 10) : c == null ? "" : String(c))))
  }
  if (nome.endsWith(".xls")) throw new Error("Arquivos .xls antigos não são lidos. Abra no Excel e salve como .xlsx ou .csv.")
  const Papa = (await import("papaparse")).default
  let texto = await arquivo.text()
  if (texto.includes("�")) texto = new TextDecoder("windows-1252").decode(await arquivo.arrayBuffer())
  const r = Papa.parse<string[]>(texto, { skipEmptyLines: "greedy" })
  return r.data
}

function dataISO(v: string): string | null {
  const s = v.trim()
  if (!s) return null
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10)
  const m = s.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})$/)
  if (m) {
    const ano = m[3].length === 2 ? (Number(m[3]) > 40 ? "19" : "20") + m[3] : m[3]
    return `${ano}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}`
  }
  return null
}
function valor(v: string): number | null {
  const s = v.replace(/[R$\s]/g, "")
  if (!s) return null
  const n = Number(s.includes(",") ? s.replace(/\./g, "").replace(",", ".") : s)
  return isNaN(n) ? null : n
}
function statusProcesso(v: string) {
  const s = normalizar(v)
  if (/arquiv/.test(s)) return "arquivado"
  if (/suspen|sobrest/.test(s)) return "suspenso"
  if (/encerr|baixad|finaliz|extint|transit/.test(s)) return "encerrado"
  return "ativo"
}

/* ------------------------------------------------------------------ */

export function Importar({ navigate }: { navigate: (r: string) => void }) {
  const { escritorioId, usuarioId } = useEscritorio()
  const [tipo, setTipo] = useState<"clientes" | "processos">("clientes")
  const [linhas, setLinhas] = useState<string[][]>([])
  const [arquivo, setArquivo] = useState("")
  const [mapa, setMapa] = useState<Record<string, number>>({})
  const [erro, setErro] = useState("")
  const [criarClientes, setCriarClientes] = useState(true)
  const [rodando, setRodando] = useState(false)
  const [progresso, setProgresso] = useState(0)
  const [resultado, setResultado] = useState<{ criados: number; pulados: number; clientesNovos: number; erros: string[] } | null>(null)

  const campos = tipo === "clientes" ? CAMPOS_CLIENTE : CAMPOS_PROCESSO
  const cabecalho = linhas[0] ?? []
  const dados = useMemo(() => linhas.slice(1).filter((l) => l.some((c) => String(c).trim())), [linhas])

  const trocarTipo = (t: string) => { setTipo(t as "clientes"); setLinhas([]); setArquivo(""); setMapa({}); setResultado(null); setErro("") }

  const abrir = async (f: File | undefined) => {
    if (!f) return
    setErro(""); setResultado(null)
    try {
      const l = await lerArquivo(f)
      if (l.length < 2) throw new Error("A planilha precisa ter uma linha de títulos e pelo menos uma linha de dados.")
      setLinhas(l); setArquivo(f.name)
      const cab = l[0].map(normalizar)
      const novo: Record<string, number> = {}
      for (const c of campos) {
        const i = cab.findIndex((h, idx) => !Object.values(novo).includes(idx) && c.sinonimos.some((s) => h === normalizar(s)))
        const j = i >= 0 ? i : cab.findIndex((h, idx) => !Object.values(novo).includes(idx) && c.sinonimos.some((s) => h.includes(normalizar(s))))
        if (j >= 0) novo[c.chave] = j
      }
      setMapa(novo)
    } catch (e) { setErro(mensagemErro(e)); setLinhas([]) }
  }

  const pegar = (linha: string[], chave: string) => (mapa[chave] === undefined ? "" : String(linha[mapa[chave]] ?? "").trim())

  const baixarModelo = () => {
    const blob = new Blob(["﻿" + MODELOS[tipo]], { type: "text/csv;charset=utf-8" })
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `modelo-${tipo}.csv`; a.click(); URL.revokeObjectURL(a.href)
  }

  const importar = async () => {
    const faltando = campos.filter((c) => c.obrigatorio && mapa[c.chave] === undefined)
    if (faltando.length) { setErro(`Escolha a coluna de: ${faltando.map((c) => c.rotulo).join(", ")}.`); return }
    if (tipo === "processos" && mapa.numero_cnj === undefined && mapa.titulo === undefined) { setErro("Escolha a coluna do número do processo ou do título."); return }
    setRodando(true); setErro(""); setProgresso(0)
    const res = { criados: 0, pulados: 0, clientesNovos: 0, erros: [] as string[] }
    try {
      const { data: existentes } = await db.from("clientes").select("id, nome, documento_digitos").limit(10000)
      const porDoc = new Map<string, string>(), porNome = new Map<string, string>()
      for (const c of (existentes as Linha[] | null) ?? []) { if (c.documento_digitos) porDoc.set(c.documento_digitos, c.id); porNome.set(normalizar(c.nome), c.id) }

      if (tipo === "clientes") {
        const novos: Linha[] = []
        for (const l of dados) {
          const nome = pegar(l, "nome")
          const doc = somenteDigitos(pegar(l, "documento"))
          if (!nome) { res.pulados++; continue }
          if ((doc && porDoc.has(doc)) || porNome.has(normalizar(nome))) { res.pulados++; continue }
          porNome.set(normalizar(nome), "novo"); if (doc) porDoc.set(doc, "novo")
          const end = { logradouro: pegar(l, "endereco") || undefined, cidade: pegar(l, "cidade") || undefined, uf: pegar(l, "uf").toUpperCase().slice(0, 2) || undefined, cep: pegar(l, "cep") || undefined }
          novos.push({
            escritorio_id: escritorioId, nome, tipo: doc.length === 14 ? "PJ" : "PF", documento: pegar(l, "documento") || null, rg: pegar(l, "rg") || null,
            email: pegar(l, "email") || null, whatsapp: pegar(l, "whatsapp") || null, telefone: pegar(l, "telefone") || null,
            data_nascimento: dataISO(pegar(l, "data_nascimento")), profissao: pegar(l, "profissao") || null, estado_civil: pegar(l, "estado_civil") || null,
            endereco: Object.values(end).some(Boolean) ? end : null, origem: pegar(l, "origem") || "Importação", observacoes: pegar(l, "observacoes") || null,
            status: "ativo", responsavel_id: usuarioId,
          })
        }
        for (let i = 0; i < novos.length; i += 200) {
          const lote = novos.slice(i, i + 200)
          const { error } = await db.from("clientes").insert(lote)
          if (error) { res.erros.push(`Linhas ${i + 2} a ${i + lote.length + 1}: ${mensagemErro(error)}`) } else res.criados += lote.length
          setProgresso(Math.round(((i + lote.length) / novos.length) * 100))
        }
      } else {
        const { data: procs } = await db.from("processos").select("numero_digitos").limit(20000)
        const numeros = new Set(((procs as Linha[] | null) ?? []).map((p) => p.numero_digitos).filter(Boolean))
        let feitos = 0
        const lote: Linha[] = []
        const enviar = async () => {
          if (!lote.length) return
          const { error } = await db.from("processos").insert(lote)
          if (error) {
            res.erros.push(mensagemErro(error))
            if (/limite/.test(String(error.message))) throw new Error("parar")
          } else res.criados += lote.length
          lote.length = 0
        }
        for (const l of dados) {
          feitos++
          const numero = pegar(l, "numero_cnj"), titulo = pegar(l, "titulo")
          if (!numero && !titulo) { res.pulados++; continue }
          const dig = somenteDigitos(numero)
          if (dig && numeros.has(dig)) { res.pulados++; continue }
          if (dig) numeros.add(dig)
          let clienteId: string | null = null
          const nomeCli = pegar(l, "cliente"), docCli = somenteDigitos(pegar(l, "cliente_documento"))
          clienteId = (docCli && porDoc.get(docCli)) || (nomeCli && porNome.get(normalizar(nomeCli))) || null
          if (clienteId === "novo") clienteId = null
          if (!clienteId && nomeCli && criarClientes) {
            const { data: c, error } = await db.from("clientes").insert({ escritorio_id: escritorioId, nome: nomeCli, documento: pegar(l, "cliente_documento") || null, tipo: docCli.length === 14 ? "PJ" : "PF", origem: "Importação", status: "ativo", responsavel_id: usuarioId }).select("id").single()
            if (!error && c) { clienteId = c.id; res.clientesNovos++; porNome.set(normalizar(nomeCli), c.id); if (docCli) porDoc.set(docCli, c.id) }
          }
          lote.push({
            escritorio_id: escritorioId, tipo: "judicial", numero_cnj: numero ? formatarCnj(numero) : null, titulo: titulo || null, cliente_id: clienteId,
            parte_contraria: pegar(l, "parte_contraria") || null, area: pegar(l, "area") || null, fase: pegar(l, "fase") || null, tribunal: pegar(l, "tribunal") || null,
            vara: pegar(l, "vara") || null, comarca: pegar(l, "comarca") || null, uf: pegar(l, "uf").toUpperCase().slice(0, 2) || null,
            valor_causa: valor(pegar(l, "valor_causa")), data_distribuicao: dataISO(pegar(l, "data_distribuicao")), status: statusProcesso(pegar(l, "status")),
            responsavel_id: usuarioId, polo_cliente: "ativo",
          })
          if (lote.length >= 100) await enviar()
          setProgresso(Math.round((feitos / dados.length) * 100))
        }
        await enviar()
      }
    } catch (e) {
      if ((e as Error).message !== "parar") res.erros.push(mensagemErro(e))
    }
    setProgresso(100); setRodando(false); setResultado(res)
    aviso(`${res.criados} ${tipo} importado(s)`)
  }

  const previa = dados.slice(0, 5)
  return <div className="page">
    <PageTitle title="Importar dados" subtitle="Traga clientes e processos de outro sistema ou de uma planilha" action={<Button icon={<Download size={16} />} onClick={baixarModelo}>Baixar planilha modelo</Button>} />
    <Tabs items={["Clientes", "Processos"]} active={tipo === "clientes" ? "Clientes" : "Processos"} onChange={(t) => trocarTipo(t === "Clientes" ? "clientes" : "processos")} />
    <Card>
      <SectionHeading title="1. Escolha a planilha" />
      <p className="x-muted" style={{ marginBottom: 12 }}>Aceita .xlsx (Excel) e .csv. A primeira linha deve ter os títulos das colunas. {tipo === "processos" ? "Importe os clientes primeiro para os processos já saírem ligados a eles." : "Clientes com o mesmo CPF/CNPJ ou o mesmo nome de um cliente já cadastrado são pulados."}</p>
      <label className="btn btn-secondary" style={{ cursor: "pointer", display: "inline-flex", gap: 8, alignItems: "center" }}><Upload size={16} />{arquivo ? "Trocar arquivo" : "Escolher arquivo"}<input type="file" accept=".xlsx,.csv,.txt" hidden onChange={(e) => { abrir(e.target.files?.[0]); e.target.value = "" }} /></label>
      {arquivo && <span style={{ marginLeft: 12 }}><FileSpreadsheet size={16} style={{ verticalAlign: -3 }} /> {arquivo} · <strong>{dados.length}</strong> linha(s)</span>}
      {erro && <p className="auth-erro" style={{ marginTop: 12 }}>{erro}</p>}
    </Card>

    {linhas.length > 0 && <Card style={{ marginTop: 16 }}>
      <SectionHeading title="2. Ligue cada campo a uma coluna da planilha" />
      <div className="form-grid" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))" }}>{campos.map((c) =>
        <Select key={c.chave} label={c.rotulo + (c.obrigatorio ? " *" : "")} value={mapa[c.chave] === undefined ? "" : String(mapa[c.chave])} onChange={(v) => setMapa((m) => { const n = { ...m }; if (v === "") delete n[c.chave]; else n[c.chave] = Number(v); return n })}>
          <option value="">Não importar</option>
          {cabecalho.map((h, i) => <option key={i} value={i}>{h || `Coluna ${i + 1}`}</option>)}
        </Select>)}
      </div>
      {tipo === "processos" && <label className="check-label" style={{ marginTop: 12 }}><input type="checkbox" checked={criarClientes} onChange={(e) => setCriarClientes(e.target.checked)} /> Cadastrar o cliente quando ele ainda não existir</label>}
      <h3 style={{ margin: "18px 0 8px", fontSize: 15 }}>Prévia das primeiras linhas</h3>
      <div style={{ overflowX: "auto" }}><Table headers={campos.filter((c) => mapa[c.chave] !== undefined).map((c) => c.rotulo)} rows={previa.map((l) => campos.filter((c) => mapa[c.chave] !== undefined).map((c) => pegar(l, c.chave) || "—"))} /></div>
    </Card>}

    {linhas.length > 0 && <Card style={{ marginTop: 16 }}>
      <SectionHeading title="3. Importar" />
      {!resultado && <Button variant="primary" onClick={importar} disabled={rodando}>{rodando ? `Importando... ${progresso}%` : `Importar ${dados.length} ${tipo}`}</Button>}
      {rodando && <div className="progress" style={{ marginTop: 12 }}><span style={{ width: `${progresso}%` }} /></div>}
      {resultado && <div style={{ display: "grid", gap: 10 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Badge tone="success">{resultado.criados} importado(s)</Badge>
          {resultado.pulados > 0 && <Badge tone="neutral">{resultado.pulados} pulado(s) por já existir ou estar sem nome/número</Badge>}
          {resultado.clientesNovos > 0 && <Badge tone="info">{resultado.clientesNovos} cliente(s) novo(s) cadastrado(s)</Badge>}
        </div>
        {resultado.erros.map((e, i) => <p key={i} className="auth-erro">{e}</p>)}
        <div style={{ display: "flex", gap: 10 }}><Button variant="primary" onClick={() => navigate(tipo)}>Ver {tipo}</Button><Button onClick={() => trocarTipo(tipo)}>Importar outra planilha</Button></div>
      </div>}
    </Card>}
  </div>
}
