import { useState } from "react"
import { ArrowLeft, ArrowRight, Check, FileSpreadsheet, Search, ShieldCheck, Upload, UsersRound } from "lucide-react"
import { Logo } from "../components/Logo"
import { Badge, Button, Card, Input, Progress, Select } from "../components/ui"
import { people } from "../data"

export function AuthPage({ navigate }: { navigate: (route: string) => void }) {
  const [twoFactor, setTwoFactor] = useState(false)
  return <div className="auth-page">
    <div className="auth-brand">
      <Logo />
      <div className="auth-quote"><span>“</span><h1>Advogar é transformar complexidade em justiça.</h1><p>A tecnologia cuida do caminho.</p></div>
      <div className="auth-trust"><ShieldCheck size={18} />Dados protegidos com criptografia de ponta a ponta</div>
    </div>
    <div className="auth-form-wrap">
      <div className="auth-form">
        {twoFactor ? <>
          <button className="back-link" onClick={() => setTwoFactor(false)}><ArrowLeft size={17} />Voltar</button>
          <Badge tone="success">Segurança reforçada</Badge>
          <h2>Confirme sua identidade</h2>
          <p>Digite o código de 6 dígitos enviado ao aplicativo autenticador de Mariana Alves.</p>
          <div className="code-inputs">{[1,2,3,4,5,6].map((n) => <input key={n} maxLength={1} defaultValue={n < 5 ? String(n + 2) : ""} />)}</div>
          <Button variant="primary" onClick={() => navigate("inicio")}>Confirmar e entrar <ArrowRight size={18} /></Button>
          <button className="text-link">Usar um código de recuperação</button>
        </> : <>
          <span className="eyebrow">Bem-vinda de volta</span>
          <h2>Acesse seu escritório</h2>
          <p>Organize seu trabalho jurídico com clareza e segurança.</p>
          <Input label="E-mail profissional" defaultValue="mariana@acmadv.com.br" />
          <Input label="Senha" type="password" defaultValue="voratissa2026" />
          <div className="form-row"><label className="check-label"><input type="checkbox" defaultChecked />Manter conectado</label><button className="text-link">Esqueci minha senha</button></div>
          <Button variant="primary" onClick={() => setTwoFactor(true)}>Entrar <ArrowRight size={18} /></Button>
          <div className="divider"><span>ou continue com</span></div>
          <div className="social-row"><Button>Google</Button><Button>Microsoft</Button></div>
          <p className="signup">Ainda não usa o Voratissa? <button onClick={() => navigate("onboarding")}>Criar escritório</button></p>
        </>}
      </div>
    </div>
  </div>
}

export function OnboardingPage({ navigate }: { navigate: (route: string) => void }) {
  const [step, setStep] = useState(1)
  const [searching, setSearching] = useState(false)
  const [found, setFound] = useState(false)
  const next = () => setStep(Math.min(4, step + 1))
  const runSearch = () => { setSearching(true); window.setTimeout(() => { setSearching(false); setFound(true) }, 900) }
  return <div className="onboarding">
    <aside><Logo /><div className="onboarding-steps">{[
      ["Seu escritório", "Dados essenciais"], ["Importar da OAB", "Processos dos tribunais"], ["Migrar dados", "Do seu sistema atual"], ["Convidar equipe", "Perfis e permissões"],
    ].map(([title, text], i) => <div className={step === i + 1 ? "active" : step > i + 1 ? "done" : ""} key={title}><span>{step > i + 1 ? <Check size={16} /> : i + 1}</span><div><strong>{title}</strong><small>{text}</small></div></div>)}</div><p>Você poderá ajustar tudo depois nas configurações.</p></aside>
    <main>
      <div className="onboarding-top"><span>Etapa {step} de 4</span><Progress value={step * 25} /></div>
      {step === 1 && <div className="step-content"><span className="step-icon">01</span><h1>Vamos preparar seu escritório</h1><p>Essas informações identificam sua conta e serão usadas nos documentos.</p><div className="form-grid"><Input label="Nome do escritório" defaultValue="Alves, Costa & Martins Advocacia" /><Input label="CNPJ" defaultValue="42.186.550/0001-07" /><Input label="Cidade" defaultValue="Vitória" /><Select label="Estado"><option>Espírito Santo</option></Select><Input label="Telefone" defaultValue="(27) 3200-4810" /><Input label="Site" defaultValue="acmadv.com.br" /></div></div>}
      {step === 2 && <div className="step-content"><span className="step-icon"><Search size={22} /></span><h1>Traga seus processos pela OAB</h1><p>Localizamos automaticamente seus processos públicos nos tribunais conectados.</p><Card className="oab-search"><div><Input label="Número da OAB" defaultValue="12.345" /><Select label="Seccional"><option>OAB/ES</option></Select></div><Button variant="primary" onClick={runSearch} disabled={searching}>{searching ? "Consultando tribunais..." : "Buscar processos"}</Button>{searching && <div className="skeleton-stack"><i /><i /><i /></div>}{found && <div className="found-result"><Check size={22} /><div><strong>142 processos encontrados</strong><span>92 ativos · 50 arquivados · TJES, TRT17 e TRF2</span></div><Badge tone="success">Prontos para importar</Badge></div>}</Card></div>}
      {step === 3 && <div className="step-content"><span className="step-icon"><Upload size={22} /></span><h1>Migre sem perder o histórico</h1><p>Importe dados do sistema anterior ou envie uma planilha.</p><div className="migration-grid">{["Astrea", "ADVBOX", "Projuris", "EasyJur"].map((x) => <Card key={x} className="provider"><strong>{x}</strong><span>Conectar e importar</span></Card>)}</div><Card className="upload-zone"><FileSpreadsheet size={32} /><strong>Envie sua planilha</strong><span>Arraste um arquivo XLSX ou CSV · até 25 MB</span><Button>Selecionar arquivo</Button></Card><Card><strong>Mapeamento de colunas</strong><div className="mapping-row"><span>cliente_nome</span><ArrowRight size={16} /><Badge tone="gold">Nome do cliente</Badge></div><div className="mapping-row"><span>numero_cnj</span><ArrowRight size={16} /><Badge tone="gold">Número do processo</Badge></div></Card></div>}
      {step === 4 && <div className="step-content"><span className="step-icon"><UsersRound size={22} /></span><h1>Convide quem trabalha com você</h1><p>Defina perfis agora. As permissões podem ser refinadas depois.</p><div className="invite-list">{people.slice(1).map((p, i) => <Card key={p.name}><div className="invite-person"><span className="avatar">{p.initials}</span><div><strong>{p.name}</strong><small>{p.oab}</small></div></div><Select value={i === 0 ? "Sócio" : p.role}><option>{p.role}</option><option>Administrador</option><option>Acesso restrito</option></Select><Badge tone={i < 2 ? "success" : "neutral"}>{i < 2 ? "Convite pronto" : "Adicionar e-mail"}</Badge></Card>)}</div></div>}
      <div className="onboarding-actions">{step > 1 ? <Button onClick={() => setStep(step - 1)}>Voltar</Button> : <span />}{step < 4 ? <Button variant="primary" onClick={next}>Continuar <ArrowRight size={18} /></Button> : <Button variant="primary" onClick={() => navigate("inicio")}>Entrar no Voratissa <ArrowRight size={18} /></Button>}</div>
    </main>
  </div>
}
