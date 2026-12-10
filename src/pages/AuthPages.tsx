import { useState } from "react"
import { ArrowRight, Check, FileSpreadsheet, Plus, Search, Trash2, Upload, UsersRound } from "lucide-react"
import { Logo } from "../components/Logo"
import { Badge, Button, Card, Input, Progress, Select } from "../components/ui"
import { convidarMembro } from "../lib/api"
import { useSessao } from "../lib/sessao"
import { supabase } from "../lib/supabase"

export { AuthPage } from "./AuthScreens"

const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ")
type Perfil = "socio" | "advogado" | "estagiario" | "financeiro" | "correspondente"

export function OnboardingPage({ navigate }: { navigate: (route: string) => void }) {
  const { perfil, recarregar } = useSessao()
  const esc = perfil?.escritorio
  const [step, setStep] = useState(1)
  const [dados, setDados] = useState({ nome: esc?.nome ?? "", cnpj: esc?.cnpj ?? "", cidade: esc?.cidade ?? "", uf: esc?.uf ?? "ES", telefone: esc?.telefone ?? "" })
  const [convites, setConvites] = useState<{ nome: string; email: string; perfil: Perfil; status?: string }[]>([{ nome: "", email: "", perfil: "advogado" }])
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState("")

  const salvarEscritorio = async () => {
    if (!esc) return setStep(2)
    setSalvando(true)
    setErro("")
    const { error } = await supabase.from("escritorios").update({ nome: dados.nome, cnpj: dados.cnpj || null, cidade: dados.cidade || null, uf: dados.uf, telefone: dados.telefone || null }).eq("id", esc.id)
    setSalvando(false)
    if (error) return setErro("Não foi possível salvar. Tente de novo.")
    await recarregar()
    setStep(2)
  }

  const enviarConvites = async () => {
    setSalvando(true)
    const lista = [...convites]
    for (const c of lista) {
      if (!c.email.trim() || c.status === "enviado") continue
      try {
        await convidarMembro(c.email.trim(), c.nome.trim(), c.perfil)
        c.status = "enviado"
      } catch (e) {
        c.status = (e as Error).message
      }
    }
    setConvites(lista)
    setSalvando(false)
    if (lista.every((c) => !c.email.trim() || c.status === "enviado")) navigate("inicio")
  }

  const proximo = () => (step === 1 ? salvarEscritorio() : step === 4 ? enviarConvites() : setStep(step + 1))

  return <div className="onboarding">
    <aside><Logo /><div className="onboarding-steps">{[
      ["Seu escritório", "Dados essenciais"], ["Sua OAB", "Monitoramento dos tribunais"], ["Migrar dados", "Do seu sistema atual"], ["Convidar equipe", "Perfis e permissões"],
    ].map(([title, text], i) => <div className={step === i + 1 ? "active" : step > i + 1 ? "done" : ""} key={title}><span>{step > i + 1 ? <Check size={16} /> : i + 1}</span><div><strong>{title}</strong><small>{text}</small></div></div>)}</div><p>Você poderá ajustar tudo depois nas configurações.</p></aside>
    <main>
      <div className="onboarding-top"><span>Etapa {step} de 4</span><Progress value={step * 25} /></div>
      {step === 1 && <div className="step-content"><span className="step-icon">01</span><h1>Vamos preparar seu escritório</h1><p>Essas informações identificam sua conta e serão usadas nos documentos.</p>
        <div className="form-grid">
          <Input label="Nome do escritório" value={dados.nome} onChange={(e) => setDados({ ...dados, nome: e.target.value })} />
          <Input label="CNPJ (opcional)" value={dados.cnpj} onChange={(e) => setDados({ ...dados, cnpj: e.target.value })} />
          <Input label="Cidade" value={dados.cidade} onChange={(e) => setDados({ ...dados, cidade: e.target.value })} />
          <Select label="Estado" value={dados.uf} onChange={(v) => setDados({ ...dados, uf: v })}>{UFS.map((u) => <option key={u} value={u}>{u}</option>)}</Select>
          <Input label="Telefone" value={dados.telefone} onChange={(e) => setDados({ ...dados, telefone: e.target.value })} />
        </div>
        {erro && <p className="auth-erro">{erro}</p>}
      </div>}
      {step === 2 && <div className="step-content"><span className="step-icon"><Search size={22} /></span><h1>Seus processos pela OAB</h1>
        <p>{perfil?.oab_numero ? <>A OAB <strong>{perfil.oab_uf} {perfil.oab_numero}</strong> já está cadastrada para monitoramento.</> : "Cadastre sua OAB em Configurações para ativar o monitoramento."}</p>
        <Card className="oab-search"><div className="found-result"><Check size={22} /><div><strong>Monitoramento cadastrado</strong><span>Assim que a conexão com os tribunais estiver ativa, seus processos e publicações chegam aqui sozinhos, todos os dias.</span></div><Badge tone="gold">Em ativação</Badge></div></Card>
      </div>}
      {step === 3 && <div className="step-content"><span className="step-icon"><Upload size={22} /></span><h1>Migre sem perder o histórico</h1><p>Vindo do Astrea, ADVBOX, Projuris, EasyJur ou de uma planilha? Nossa equipe faz a migração junto com você, sem custo no teste grátis.</p>
        <div className="migration-grid">{["Astrea", "ADVBOX", "Projuris", "EasyJur"].map((x) => <Card key={x} className="provider"><strong>{x}</strong><span>Migração assistida</span></Card>)}</div>
        <Card className="upload-zone"><FileSpreadsheet size={32} /><strong>Tem uma planilha?</strong><span>Envie depois pela Central de Ajuda: a gente importa para você.</span></Card>
      </div>}
      {step === 4 && <div className="step-content"><span className="step-icon"><UsersRound size={22} /></span><h1>Convide quem trabalha com você</h1><p>Cada pessoa recebe um e-mail para criar a senha. As permissões podem ser refinadas depois.</p>
        <div className="invite-list">{convites.map((c, i) => <Card key={i}>
          <div className="invite-fields">
            <Input placeholder="Nome" value={c.nome} onChange={(e) => setConvites(convites.map((x, j) => j === i ? { ...x, nome: e.target.value } : x))} />
            <Input placeholder="E-mail" type="email" value={c.email} onChange={(e) => setConvites(convites.map((x, j) => j === i ? { ...x, email: e.target.value, status: undefined } : x))} />
            <Select value={c.perfil} onChange={(v) => setConvites(convites.map((x, j) => j === i ? { ...x, perfil: v as Perfil } : x))}>
              <option value="socio">Sócio</option><option value="advogado">Advogado</option><option value="estagiario">Estagiário</option><option value="financeiro">Financeiro</option><option value="correspondente">Correspondente</option>
            </Select>
          </div>
          {c.status === "enviado" ? <Badge tone="success">Convite enviado</Badge> : c.status ? <Badge tone="danger">{c.status}</Badge> : <button className="icon-only" aria-label="Remover" onClick={() => setConvites(convites.filter((_, j) => j !== i))}><Trash2 size={16} /></button>}
        </Card>)}</div>
        <Button onClick={() => setConvites([...convites, { nome: "", email: "", perfil: "advogado" }])}><Plus size={16} />Adicionar pessoa</Button>
      </div>}
      <div className="onboarding-actions">
        {step > 1 ? <Button onClick={() => setStep(step - 1)}>Voltar</Button> : <span />}
        <div className="onboarding-actions-right">
          {step === 4 && <Button variant="ghost" onClick={() => navigate("inicio")}>Pular por agora</Button>}
          <Button variant="primary" onClick={proximo} disabled={salvando}>{salvando ? "Salvando..." : step < 4 ? <>Continuar <ArrowRight size={18} /></> : <>Enviar convites e entrar <ArrowRight size={18} /></>}</Button>
        </div>
      </div>
    </main>
  </div>
}
