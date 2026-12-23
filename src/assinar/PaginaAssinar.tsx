import { useEffect, useState } from "react"
import { CheckCircle2, FileSignature, ShieldCheck, XCircle } from "lucide-react"
import { MarcaLogo } from "../components/Logo"
import { supabase } from "../lib/supabase"
import "../legal/legal.css"
import "./assinar.css"

type Dados = { signatario: string; status: string; expira_em: string; assinado_em?: string; nome_assinado?: string; hash?: string; conteudo: string; documento: string; escritorio: string }

const rpc = (nome: string, args: Record<string, unknown>) => (supabase as unknown as { rpc: (n: string, a: Record<string, unknown>) => Promise<{ data: unknown; error: { message: string } | null }> }).rpc(nome, args)
const srcdoc = (html: string) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>body{font-family:"Times New Roman",serif;font-size:12pt;line-height:1.6;color:#111;margin:28px 32px;}p{margin:0 0 10px;text-align:justify}h1,h2,h3{font-size:13pt;text-align:center}</style></head><body>${html}</body></html>`
const mensagem = (e: { message?: string } | null) => e?.message || "Não foi possível concluir. Tente de novo."

export default function PaginaAssinar({ token }: { token: string }) {
  const [dados, setDados] = useState<Dados | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [nome, setNome] = useState("")
  const [cpf, setCpf] = useState("")
  const [aceite, setAceite] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState("")
  const [recusando, setRecusando] = useState(false)
  const [motivo, setMotivo] = useState("")

  useEffect(() => {
    document.title = "Assinar documento | DireitoGest"
    rpc("assinatura_por_token", { p_token: token }).then(({ data }) => { setDados(data as Dados | null); setCarregando(false) })
  }, [token])

  const assinar = async () => {
    setErro("")
    if (nome.trim().split(/\s+/).length < 2) { setErro("Digite seu nome completo."); return }
    if (![11, 14].includes(cpf.replace(/\D/g, "").length)) { setErro("Digite um CPF (11 números) ou CNPJ (14 números)."); return }
    if (!aceite) { setErro("Marque que leu e concorda com o documento."); return }
    setEnviando(true)
    const { data, error } = await rpc("assinar_documento", { p_token: token, p_nome: nome, p_cpf: cpf, p_user_agent: navigator.userAgent })
    setEnviando(false)
    if (error) { setErro(mensagem(error)); return }
    setDados(data as Dados)
    window.scrollTo(0, 0)
  }
  const recusar = async () => {
    setEnviando(true)
    const { data, error } = await rpc("recusar_documento", { p_token: token, p_motivo: motivo })
    setEnviando(false)
    if (error) { setErro(mensagem(error)); return }
    setDados(data as Dados); setRecusando(false)
  }

  const topo = <header className="lg-top"><div className="lg-wrap lg-top-in"><span className="lg-logo"><MarcaLogo size={24} /><strong>Direito<span>Gest</span></strong></span><span className="as-seguro"><ShieldCheck size={15} /> Assinatura segura</span></div></header>

  if (carregando) return <div className="lg">{topo}<main className="lg-wrap lg-main"><p>Carregando o documento...</p></main></div>
  if (!dados) return <div className="lg">{topo}<main className="lg-wrap lg-main"><h1>Link inválido</h1><p className="lg-resumo">Este link de assinatura não existe ou foi digitado errado. Peça um novo link ao escritório.</p></main></div>

  const aberto = dados.status === "pendente" || dados.status === "visualizado"
  return <div className="lg">
    {topo}
    <main className="lg-wrap lg-main as-main">
      <p className="lg-olho">{dados.escritorio}</p>
      <h1>{dados.documento}</h1>

      {dados.status === "assinado" && <div className="as-aviso ok"><CheckCircle2 size={22} /><div><strong>Documento assinado</strong><p>Assinado por {dados.nome_assinado} em {new Date(dados.assinado_em!).toLocaleString("pt-BR")}. O escritório já foi avisado e você pode fechar esta página.</p><small>Código de verificação (SHA-256): {dados.hash}</small></div></div>}
      {dados.status === "recusado" && <div className="as-aviso"><XCircle size={22} /><div><strong>Assinatura recusada</strong><p>O escritório foi avisado. Se foi engano, peça um novo link.</p></div></div>}
      {dados.status === "expirado" && <div className="as-aviso"><XCircle size={22} /><div><strong>Link expirado</strong><p>O prazo para assinar terminou ou o link foi cancelado. Peça um novo link ao escritório.</p></div></div>}

      {aberto && <p className="lg-resumo">Olá, {dados.signatario.split(" ")[0]}. Leia o documento abaixo e, se estiver de acordo, assine com seu nome e CPF. Disponível até {new Date(dados.expira_em).toLocaleDateString("pt-BR")}.</p>}

      <iframe className="as-doc" title="Documento" sandbox="" srcDoc={srcdoc(dados.conteudo)} />

      {aberto && !recusando && <section className="as-form">
        <h2><FileSignature size={20} /> Assinar</h2>
        <label>Nome completo<input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" /></label>
        <label>CPF<input value={cpf} onChange={(e) => setCpf(e.target.value)} inputMode="numeric" placeholder="000.000.000-00" /></label>
        <label className="as-check"><input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} /><span>Li o documento acima, concordo com o conteúdo e assino eletronicamente. Sei que serão registrados meu nome, CPF, data, hora e endereço IP.</span></label>
        {erro && <p className="as-erro" role="alert">{erro}</p>}
        <div className="as-botoes">
          <button className="as-btn" disabled={enviando} onClick={assinar}>{enviando ? "Assinando..." : "Assinar documento"}</button>
          <button className="as-link" onClick={() => setRecusando(true)}>Não concordo / recusar</button>
        </div>
        <p className="as-nota">Assinatura eletrônica simples, nos termos da Lei 14.063/2020. Ao assinar, o texto fica identificado por um código (hash) que comprova que não foi alterado.</p>
      </section>}

      {aberto && recusando && <section className="as-form">
        <h2>Recusar assinatura</h2>
        <label>Motivo (opcional)<textarea value={motivo} onChange={(e) => setMotivo(e.target.value)} rows={3} /></label>
        {erro && <p className="as-erro" role="alert">{erro}</p>}
        <div className="as-botoes">
          <button className="as-btn perigo" disabled={enviando} onClick={recusar}>{enviando ? "Enviando..." : "Confirmar recusa"}</button>
          <button className="as-link" onClick={() => setRecusando(false)}>Voltar</button>
        </div>
      </section>}
    </main>
    <footer className="lg-rodape"><div className="lg-wrap">Assinatura feita pelo DireitoGest · <a href="/privacidade" style={{ color: "#C6CEDB" }}>Política de Privacidade</a></div></footer>
  </div>
}
