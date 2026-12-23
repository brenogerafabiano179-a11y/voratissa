import { useEffect, useState } from "react"
import { CalendarClock, Download, FileText, Mail, Phone, Scale, ShieldCheck, Wallet } from "lucide-react"
import { MarcaLogo } from "../components/Logo"
import { supabase } from "../lib/supabase"
import "../legal/legal.css"
import "../assinar/assinar.css"
import "./portal.css"

type Processo = { id: string; numero?: string; titulo?: string; area?: string; fase?: string; status?: string; vara?: string; comarca?: string; uf?: string; parte_contraria?: string; andamentos: { data: string; texto: string }[]; audiencias: { data_hora: string; tipo?: string; modalidade?: string; local?: string; link?: string }[] }
type Dados = {
  cliente: string
  escritorio: { nome: string; telefone?: string; email?: string; cidade?: string; uf?: string }
  processos: Processo[]
  documentos: { id: string; nome: string; tipo?: string; data: string; arquivo: boolean }[]
  pagamentos: { descricao?: string; valor: number; vencimento: string; atrasado: boolean }[]
}

const rpc = (nome: string, args: Record<string, unknown>) => (supabase as unknown as { rpc: (n: string, a: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }> }).rpc(nome, args)
const data = (d?: string) => (d ? new Date(d.length === 10 ? `${d}T12:00:00` : d).toLocaleDateString("pt-BR") : "")
const dataHora = (d?: string) => (d ? new Date(d).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "")
const moeda = (v: number) => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" })
const ROTULO_STATUS: Record<string, string> = { ativo: "Em andamento", suspenso: "Suspenso", arquivado: "Arquivado", encerrado: "Encerrado", baixado: "Encerrado" }

export default function PaginaPortal({ token }: { token: string }) {
  const [dados, setDados] = useState<Dados | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState("")
  const [baixando, setBaixando] = useState<string | null>(null)
  const [erroDoc, setErroDoc] = useState("")

  useEffect(() => {
    document.title = "Acompanhe seu processo | DireitoGest"
    rpc("portal_por_token", { p_token: token }).then(({ data, error }) => {
      if (error) setErro(error.message)
      setDados(data as Dados | null); setCarregando(false)
    })
  }, [token])

  const abrirDocumento = async (id: string) => {
    setBaixando(id); setErroDoc("")
    const { data: r, error } = await supabase.functions.invoke("portal-documento", { body: { token, documentoId: id } })
    setBaixando(null)
    if (error || !r) { setErroDoc("Não foi possível abrir o documento agora. Tente de novo em instantes."); return }
    if (r.url) { window.location.href = r.url; return }
    const w = window.open("", "_blank")
    if (!w) return
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${String(r.nome).replace(/</g, "")}</title><style>body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.6;max-width:760px;margin:32px auto;padding:0 20px}</style></head><body>${r.html}</body></html>`)
    w.document.close()
  }

  const topo = <header className="lg-top"><div className="lg-wrap lg-top-in"><span className="lg-logo"><MarcaLogo size={24} /><strong>Direito<span>Gest</span></strong></span><span className="as-seguro"><ShieldCheck size={15} /> Acesso seguro</span></div></header>

  if (carregando) return <div className="lg">{topo}<main className="lg-wrap lg-main"><p>Carregando...</p></main></div>
  if (!dados) return <div className="lg">{topo}<main className="lg-wrap lg-main"><h1>Link indisponível</h1><p className="lg-resumo">{erro || "Este link não existe mais ou foi substituído por um novo. Peça o link atualizado ao seu escritório."}</p></main></div>

  const e = dados.escritorio
  const fone = (e.telefone ?? "").replace(/\D/g, "")
  const audiencias = dados.processos.flatMap((p) => p.audiencias.map((a) => ({ ...a, processo: p.titulo ?? p.numero }))).sort((a, b) => a.data_hora.localeCompare(b.data_hora))

  return <div className="lg">
    {topo}
    <main className="lg-wrap lg-main pt-main">
      <p className="lg-olho">{e.nome}</p>
      <h1>Olá, {dados.cliente.split(" ")[0]}</h1>
      <p className="lg-resumo">Aqui você acompanha seus processos com o escritório: o andamento, as próximas audiências, os documentos liberados para você e os pagamentos em aberto.</p>

      {audiencias.length > 0 && <section className="pt-card destaque">
        <h2><CalendarClock size={20} /> Próximas audiências</h2>
        {audiencias.map((a, i) => <div key={i} className="pt-linha">
          <strong>{dataHora(a.data_hora)}</strong>
          <span>{[a.tipo, a.modalidade].filter(Boolean).join(" · ")}{a.processo ? ` · ${a.processo}` : ""}</span>
          {a.local && <small>{a.local}</small>}
          {a.link && <a href={a.link} target="_blank" rel="noopener noreferrer">Entrar na sala virtual</a>}
        </div>)}
      </section>}

      <section className="pt-card">
        <h2><Scale size={20} /> Seus processos</h2>
        {dados.processos.length === 0 ? <p className="pt-vazio">Nenhum processo para mostrar no momento.</p>
          : dados.processos.map((p) => <article key={p.id} className="pt-processo">
            <div className="pt-processo-topo">
              <div><h3>{p.titulo || "Processo"}</h3>{p.numero && <small>Nº {p.numero}</small>}</div>
              {p.status && <span className="pt-status">{ROTULO_STATUS[p.status] ?? p.status}</span>}
            </div>
            <p className="pt-meta">{[p.area, p.fase, [p.vara, p.comarca && `${p.comarca}${p.uf ? `/${p.uf}` : ""}`].filter(Boolean).join(", "), p.parte_contraria && `Parte contrária: ${p.parte_contraria}`].filter(Boolean).join(" · ")}</p>
            {p.andamentos.length > 0 ? <ol className="pt-tl">{p.andamentos.map((a, i) => <li key={i}><time>{data(a.data)}</time><span>{a.texto}</span></li>)}</ol>
              : <p className="pt-vazio">Ainda não há andamentos registrados.</p>}
          </article>)}
      </section>

      <section className="pt-card">
        <h2><FileText size={20} /> Documentos</h2>
        {dados.documentos.length === 0 ? <p className="pt-vazio">Nenhum documento liberado para você ainda.</p>
          : dados.documentos.map((d) => <div key={d.id} className="pt-doc">
            <span><strong>{d.nome}</strong><small>{data(d.data)}</small></span>
            <button onClick={() => abrirDocumento(d.id)} disabled={baixando === d.id}><Download size={15} /> {baixando === d.id ? "Abrindo..." : d.arquivo ? "Baixar" : "Abrir"}</button>
          </div>)}
        {erroDoc && <p className="as-erro" role="alert" style={{ marginTop: 10 }}>{erroDoc}</p>}
      </section>

      {dados.pagamentos.length > 0 && <section className="pt-card">
        <h2><Wallet size={20} /> Pagamentos em aberto</h2>
        {dados.pagamentos.map((p, i) => <div key={i} className="pt-doc">
          <span><strong>{p.descricao || "Honorários"}</strong><small className={p.atrasado ? "pt-atraso" : ""}>{p.atrasado ? "Venceu em " : "Vence em "}{data(p.vencimento)}</small></span>
          <strong>{moeda(p.valor)}</strong>
        </div>)}
        <p className="pt-nota">Para pagar ou tirar dúvidas, fale com o escritório.</p>
      </section>}

      <section className="pt-card">
        <h2>Fale com o escritório</h2>
        <div className="pt-contato">
          {fone && <a className="as-btn" href={`https://wa.me/${fone.length <= 11 ? "55" + fone : fone}`} target="_blank" rel="noopener noreferrer"><Phone size={16} /> WhatsApp</a>}
          {e.email && <a className="as-link" href={`mailto:${e.email}`}><Mail size={15} /> {e.email}</a>}
          {!fone && !e.email && <p className="pt-vazio">Entre em contato com o escritório pelos canais de sempre.</p>}
        </div>
      </section>
      <p className="pt-nota">Este link é pessoal. Não compartilhe com outras pessoas.</p>
    </main>
    <footer className="lg-rodape"><div className="lg-wrap">Portal feito pelo DireitoGest · <a href="/privacidade" style={{ color: "#C6CEDB" }}>Política de Privacidade</a></div></footer>
  </div>
}
