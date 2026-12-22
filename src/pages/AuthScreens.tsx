import { useState, type FormEvent } from "react"
import { ArrowLeft, ArrowRight, Check, MailCheck, ShieldCheck } from "lucide-react"
import { Logo } from "../components/Logo"
import { Badge, Button, Input, Select } from "../components/ui"
import { cadastrarTesteGratis, entrar, recuperarSenha } from "../lib/api"
import { useSessao } from "../lib/sessao"
import { supabase } from "../lib/supabase"

const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ")

function Marca() {
  return <div className="auth-brand">
    <a href="/" className="auth-voltar" aria-label="Voltar ao site do DireitoGest"><Logo /></a>
    <div className="auth-quote"><span>“</span><h1>Advogar é transformar complexidade em justiça.</h1><p>A tecnologia cuida do caminho.</p></div>
    <div className="auth-trust"><ShieldCheck size={18} />Dados no Brasil, isolados por escritório e com sigilo por processo</div>
  </div>
}

function Erro({ texto }: { texto: string }) {
  return texto ? <p className="auth-erro" role="alert">{texto}</p> : null
}

type Modo = "entrar" | "cadastro" | "recuperar"
const CAMINHO: Record<Modo, string> = { entrar: "/entrar", cadastro: "/cadastro", recuperar: "/recuperar-senha" }

export function AuthPage({ onCadastrado, modoInicial = "entrar", porteInicial, nivelInicial }: { onCadastrado: () => void; modoInicial?: Modo; porteInicial?: string; nivelInicial?: string }) {
  const [modo, setModoBruto] = useState<Modo>(modoInicial)
  const setModo = (m: Modo) => {
    setModoBruto(m)
    if (window.location.pathname !== CAMINHO[m]) window.history.replaceState(null, "", CAMINHO[m])
  }
  return <div className="auth-page">
    <Marca />
    <div className="auth-form-wrap">
      <a href="/" className="auth-voltar-site"><ArrowLeft size={15} /> Voltar ao site</a>
      {modo === "entrar" && <FormEntrar irPara={setModo} />}
      {modo === "cadastro" && <FormCadastro irPara={setModo} onCadastrado={onCadastrado} porteInicial={porteInicial} nivelInicial={nivelInicial} />}
      {modo === "recuperar" && <FormRecuperar irPara={setModo} />}
    </div>
  </div>
}

type Ir = (m: "entrar" | "cadastro" | "recuperar") => void

function FormEntrar({ irPara }: { irPara: Ir }) {
  const [email, setEmail] = useState("")
  const [senha, setSenha] = useState("")
  const [erro, setErro] = useState("")
  const [enviando, setEnviando] = useState(false)
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setErro("")
    setEnviando(true)
    try {
      await entrar(email.trim(), senha)
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }
  return <form className="auth-form" onSubmit={enviar}>
    <span className="eyebrow">Bem-vindo de volta</span>
    <h2>Acesse seu escritório</h2>
    <p>Organize seu trabalho jurídico com clareza e segurança.</p>
    <Input label="E-mail profissional" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
    <Input label="Senha" type="password" autoComplete="current-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
    <div className="form-row"><span /><button type="button" className="text-link" onClick={() => irPara("recuperar")}>Esqueci minha senha</button></div>
    <Erro texto={erro} />
    <Button variant="primary" type="submit" disabled={enviando}>{enviando ? "Entrando..." : <>Entrar <ArrowRight size={18} /></>}</Button>
    <p className="signup">Ainda não usa o DireitoGest? <button type="button" onClick={() => irPara("cadastro")}>Teste grátis por 7 dias</button></p>
  </form>
}

function FormCadastro({ irPara, onCadastrado, porteInicial, nivelInicial }: { irPara: Ir; onCadastrado: () => void; porteInicial?: string; nivelInicial?: string }) {
  const [f, setF] = useState({ nome: "", email: "", senha: "", nomeEscritorio: "", telefone: "", oabNumero: "", oabUf: "ES", porte: ["pequeno", "medio", "grande"].includes(porteInicial ?? "") ? porteInicial! : "pequeno", nivel: ["start", "escritorio", "elite"].includes(nivelInicial ?? "") ? nivelInicial! : "escritorio", site: "" })
  const [aceite, setAceite] = useState(false)
  const [erro, setErro] = useState("")
  const [enviando, setEnviando] = useState(false)
  const campo = (k: keyof typeof f) => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) })
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setErro("")
    if (f.senha.length < 8) return setErro("A senha precisa ter pelo menos 8 caracteres.")
    if (!aceite) return setErro("É preciso aceitar os termos de uso e a política de privacidade.")
    setEnviando(true)
    try {
      await cadastrarTesteGratis({ ...f, porte: f.porte as "pequeno", nivel: f.nivel as "escritorio", aceitouPolitica: true })
      onCadastrado()
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setEnviando(false)
    }
  }
  return <form className="auth-form" onSubmit={enviar}>
    <button type="button" className="back-link" onClick={() => irPara("entrar")}><ArrowLeft size={17} />Já tenho conta</button>
    <Badge tone="gold">7 dias grátis · sem cartão</Badge>
    <h2>Crie seu escritório</h2>
    <p>Em menos de um minuto você já está dentro do sistema.</p>
    <Input label="Seu nome completo" autoComplete="name" required {...campo("nome")} />
    <Input label="Nome do escritório" required {...campo("nomeEscritorio")} />
    <Input label="E-mail profissional" type="email" autoComplete="email" required {...campo("email")} />
    <Input label="Senha (mínimo 8 caracteres)" type="password" autoComplete="new-password" required minLength={8} {...campo("senha")} />
    <div className="auth-duo">
      <Input label="Nº da OAB" inputMode="numeric" {...campo("oabNumero")} />
      <Select label="Seccional" value={f.oabUf} onChange={(v) => setF({ ...f, oabUf: v })}>{UFS.map((u) => <option key={u} value={u}>OAB/{u}</option>)}</Select>
    </div>
    <div className="auth-duo">
      <Input label="WhatsApp" type="tel" autoComplete="tel" {...campo("telefone")} />
      <Select label="Quantas pessoas vão usar" value={f.porte} onChange={(v) => setF({ ...f, porte: v })}>
        <option value="pequeno">Até 3 pessoas</option><option value="medio">De 4 a 10 pessoas</option><option value="grande">De 11 a 30 pessoas</option>
      </Select>
    </div>
    <Select label="Plano que pretende usar" value={f.nivel} onChange={(v) => setF({ ...f, nivel: v })}>
      <option value="start">Start (recursos principais e IA)</option><option value="escritorio">Escritório (+ relatórios, sigilo, portal e WhatsApp)</option><option value="elite">Elite (todos os recursos)</option>
    </Select>
    <p className="auth-nota">Nos 7 dias de teste, todos os recursos ficam liberados. O plano só vale quando você assinar.</p>
    <input className="auth-mel" tabIndex={-1} autoComplete="off" aria-hidden {...campo("site")} />
    <label className="check-label"><input type="checkbox" checked={aceite} onChange={(e) => setAceite(e.target.checked)} /><span>Li e aceito os <a href="/termos" target="_blank" rel="noopener">Termos de Uso</a> e a <a href="/privacidade" target="_blank" rel="noopener">Política de Privacidade</a></span></label>
    <Erro texto={erro} />
    <Button variant="primary" type="submit" disabled={enviando}>{enviando ? "Criando seu escritório..." : <>Começar teste grátis <ArrowRight size={18} /></>}</Button>
  </form>
}

function FormRecuperar({ irPara }: { irPara: Ir }) {
  const [email, setEmail] = useState("")
  const [enviado, setEnviado] = useState(false)
  const [erro, setErro] = useState("")
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    setErro("")
    try {
      await recuperarSenha(email.trim())
      setEnviado(true)
    } catch (err) {
      setErro((err as Error).message)
    }
  }
  return <form className="auth-form" onSubmit={enviar}>
    <button type="button" className="back-link" onClick={() => irPara("entrar")}><ArrowLeft size={17} />Voltar</button>
    {enviado ? <>
      <span className="step-icon"><MailCheck size={22} /></span>
      <h2>Confira seu e-mail</h2>
      <p>Se existir uma conta para <strong>{email}</strong>, você vai receber um link para criar uma nova senha.</p>
    </> : <>
      <h2>Recuperar senha</h2>
      <p>Informe seu e-mail e enviaremos um link para criar uma nova senha.</p>
      <Input label="E-mail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      <Erro texto={erro} />
      <Button variant="primary" type="submit">Enviar link</Button>
    </>}
  </form>
}

/** Aberta pelo link de recuperação de senha ou de convite da equipe. */
export function DefinirSenhaPage() {
  const { senhaDefinida, sessao } = useSessao()
  const [senha, setSenha] = useState("")
  const [confirma, setConfirma] = useState("")
  const [erro, setErro] = useState("")
  const [ok, setOk] = useState(false)
  const enviar = async (e: FormEvent) => {
    e.preventDefault()
    if (senha.length < 8) return setErro("A senha precisa ter pelo menos 8 caracteres.")
    if (senha !== confirma) return setErro("As senhas não conferem.")
    const { error } = await supabase.auth.updateUser({ password: senha })
    if (error) return setErro("O link expirou. Peça um novo link de acesso.")
    setOk(true)
    window.setTimeout(senhaDefinida, 1200)
  }
  return <div className="auth-page">
    <Marca />
    <div className="auth-form-wrap">
      <form className="auth-form" onSubmit={enviar}>
        {ok ? <><span className="step-icon"><Check size={22} /></span><h2>Senha definida</h2><p>Entrando no seu escritório...</p></> : <>
          <h2>Crie sua senha</h2>
          <p>{sessao ? `Conta: ${sessao.user.email}` : "Validando seu link..."}</p>
          <Input label="Nova senha" type="password" autoComplete="new-password" value={senha} onChange={(e) => setSenha(e.target.value)} />
          <Input label="Repita a senha" type="password" autoComplete="new-password" value={confirma} onChange={(e) => setConfirma(e.target.value)} />
          <Erro texto={erro} />
          <Button variant="primary" type="submit" disabled={!sessao}>Salvar e entrar</Button>
        </>}
      </form>
    </div>
  </div>
}

export function CarregandoPage() {
  return <div className="auth-loading"><Logo /><div className="auth-spinner" /></div>
}

/** Login válido, mas sem escritório ativo (acesso removido ou teste encerrado). */
export function SemAcessoPage({ motivo }: { motivo: string }) {
  return <div className="auth-loading"><Logo /><h2>{motivo}</h2><p>Fale com o sócio do seu escritório ou com o suporte do DireitoGest.</p><Button onClick={() => supabase.auth.signOut()}>Sair</Button></div>
}
