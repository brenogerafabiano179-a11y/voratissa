import { useState } from "react"
import { useSessao } from "../lib/sessao"
import { supabase } from "../lib/supabase"
import { VERSAO_DOCUMENTOS, VERSAO_LEGIVEL } from "../legal/documentos"
import { BookOpen, ChevronRight, Mail, Search } from "lucide-react"
import { ARTIGOS, CATEGORIAS } from "./ajudaArtigos"
import { Button, Card, PageTitle, SectionHeading } from "../components/ui"

export function AppearanceTab({ theme, setTheme }: { theme: string; setTheme: (t: string) => void }) {
  return <Card><SectionHeading title="Aparência" /><div className="x-themes">{[["claro", "Claro", "Fundo marfim e cartões brancos"], ["escuro", "Escuro", "Navy profundo, ideal à noite"], ["contraste", "Alto contraste", "Mais legibilidade e bordas fortes"]].map(([k, t, d]) => <button key={k} className={theme === k ? "active" : ""} onClick={() => setTheme(k)}><div className={`x-theme-preview ${k}`}><i /><i /><i /></div><strong>{t}</strong><span>{d}</span></button>)}</div><p className="x-muted x-mt">Atalho: pressione <kbd>T</kbd> em qualquer tela para alternar entre claro e escuro.</p></Card>
}

export function ShortcutsContent() {
  return <div className="x-shortcuts modal-body">{[["Ctrl / ⌘ + K", "Buscar processos, clientes e documentos"], ["N", "Criar novo item"], ["T", "Alternar tema claro/escuro"], ["?", "Ver estes atalhos"], ["Esc", "Fechar janelas"]].map(([k, d]) => <div key={k}><kbd>{k}</kbd><span>{d}</span></div>)}</div>
}

export function Ajuda({ navigate }: { navigate: (r: string) => void }) {
  const [busca, setBusca] = useState("")
  const [categoria, setCategoria] = useState<string | null>(null)
  const [aberto, setAberto] = useState<string | null>(null)
  const termo = normalizarBusca(busca)
  const lista = ARTIGOS.filter((a) => termo
    ? normalizarBusca([a.titulo, ...a.texto, ...(a.passos ?? [])].join(" ")).includes(termo)
    : !categoria || a.categoria === categoria)
  const nomeCategoria = (id: string) => CATEGORIAS.find(([c]) => c === id)?.[1] ?? ""
  return <div className="page">
    <PageTitle title="Central de Ajuda" subtitle="Como usar cada parte do DireitoGest, passo a passo" />
    <Card style={{ marginBottom: 16 }}>
      <label className="ajuda-busca"><Search size={18} /><input value={busca} onChange={(e) => { setBusca(e.target.value); setAberto(null) }} placeholder="Buscar na ajuda: prazo, procuração, importar, equipe..." aria-label="Buscar na ajuda" /></label>
      {!termo && <div className="ajuda-cats" role="group" aria-label="Assuntos">
        <button className={!categoria ? "on" : ""} onClick={() => { setCategoria(null); setAberto(null) }}>Todos</button>
        {CATEGORIAS.map(([id, nome]) => <button key={id} className={categoria === id ? "on" : ""} onClick={() => { setCategoria(id); setAberto(null) }}>{nome}</button>)}
      </div>}
    </Card>
    <div style={{ display: "grid", gap: 16 }}>
      <Card>
        <SectionHeading title={termo ? `${lista.length} resultado(s) para "${busca.trim()}"` : categoria ? nomeCategoria(categoria) : "Todos os artigos"} />
        {lista.length === 0 && <p className="x-muted">Nada encontrado. Tente outra palavra, como "prazo", "documento" ou "financeiro".</p>}
        {lista.map((a) => <div key={a.id} style={{ borderTop: "1px solid var(--border)", padding: "12px 0" }}>
          <button aria-expanded={aberto === a.id} onClick={() => setAberto(aberto === a.id ? null : a.id)} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", border: 0, background: "transparent", textAlign: "left", fontWeight: 600, color: "inherit", cursor: "pointer" }}>
            <BookOpen size={16} style={{ flex: "none" }} /><span>{a.titulo}</span>
            {(termo || !categoria) && <span className="x-muted" style={{ fontWeight: 400, fontSize: 12.5, marginLeft: 8 }}>{nomeCategoria(a.categoria)}</span>}
            <ChevronRight size={16} style={{ marginLeft: "auto", flex: "none", transform: aberto === a.id ? "rotate(90deg)" : undefined }} />
          </button>
          {aberto === a.id && <div className="ajuda-artigo">
            {a.texto.map((t, i) => <p key={i}>{t}</p>)}
            {a.passos && <ol>{a.passos.map((p, i) => <li key={i}>{p}</li>)}</ol>}
            {a.rota && <Button onClick={() => navigate(a.rota!)}>{a.rotuloRota ?? "Abrir"} <ChevronRight size={15} /></Button>}
          </div>}
        </div>)}
      </Card>
      <DocumentosLegais />
      <Card><SectionHeading title="Ainda precisa de ajuda?" /><p className="x-muted"><Mail size={15} style={{ verticalAlign: "middle" }} /> Fale com o suporte da Growthfy Tech pelo e-mail do seu cadastro. A assistente de suporte com IA, que responde dúvidas sobre o sistema, está em ativação.</p></Card>
    </div>
  </div>
}

const normalizarBusca = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim()

function DocumentosLegais() {
  const { perfil, recarregar } = useSessao()
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState("")
  const p = perfil as { id?: string; privacidade_versao?: string | null; privacidade_aceita_em?: string | null } | null
  const atual = p?.privacidade_versao === VERSAO_DOCUMENTOS
  const aceitar = async () => {
    setSalvando(true); setErro("")
    const { error } = await supabase.from("usuarios").update({ privacidade_versao: VERSAO_DOCUMENTOS, privacidade_aceita_em: new Date().toISOString() }).eq("id", p?.id ?? "")
    setSalvando(false)
    if (error) setErro("Não foi possível registrar o aceite agora. Tente de novo.")
    else await recarregar()
  }
  const quando = p?.privacidade_aceita_em ? new Date(p.privacidade_aceita_em).toLocaleDateString("pt-BR") : null
  return <Card><SectionHeading title="Termos de Uso e Política de Privacidade" />
    <p className="x-muted">Leia os documentos que regulam o uso do DireitoGest: <a href="/termos" target="_blank" rel="noopener">Termos de Uso</a> e <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a>. Versão em vigor: {VERSAO_LEGIVEL}.</p>
    <p style={{ marginTop: 10 }}>{atual ? `Você aceitou a versão em vigor${quando ? ` em ${quando}` : ""}.` : p?.privacidade_versao ? `Você aceitou uma versão anterior${quando ? ` em ${quando}` : ""}. Leia a versão nova e confirme.` : "Você ainda não registrou o aceite dos documentos."}</p>
    {!atual && <div style={{ marginTop: 10 }}><Button variant="primary" disabled={salvando} onClick={aceitar}>{salvando ? "Registrando..." : "Li e aceito a versão em vigor"}</Button></div>}
    {erro && <p style={{ color: "var(--danger, #b42318)", marginTop: 8 }}>{erro}</p>}
  </Card>
}
