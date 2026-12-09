import { useState, type ReactNode } from "react"
import {
  AtSign, BookOpen, CalendarClock, Check, CheckCircle2, ChevronRight, Circle, ClipboardList, Coins, Copy, Download, FileSignature,
  FileText, Gavel, Inbox, KeyRound, Landmark, Link2, ListChecks, Lock, Mail, MapPin, MessageSquare, Mic, Paperclip, Pause, Play,
  Plus, Quote, Search, Send, ShieldCheck, Sparkles, Star, Undo2, Upload, UsersRound, Video,
} from "lucide-react"
import { Avatar, Badge, Button, Card, Input, Modal, PageTitle, Progress, SectionHeading, Select, Table, Tabs, Toast } from "../components/ui"
import { mainProcess } from "../data"

function useFlash() {
  const [toast, setToast] = useState("")
  const flash = (t: string) => { setToast(t); window.setTimeout(() => setToast(""), 2400) }
  return { toast, flash, node: toast ? <Toast message={toast} /> : null }
}

/* ---------- Bloqueio por plano ---------- */
export function UpgradeModal({ feature, onClose }: { feature: string; onClose: () => void }) {
  const { flash, node } = useFlash()
  return <Modal title="Disponível no plano Avançado" onClose={onClose}>
    <div className="x-upgrade modal-body">
      <div className="x-upgrade-icon"><Lock size={22} /></div>
      <p><strong>{feature}</strong> faz parte do plano <strong>Médio · Avançado</strong>. Seu escritório está no plano Profissional.</p>
      <div className="x-upgrade-compare">
        <div><span>Profissional · atual</span><strong>R$ 689<small>/mês</small></strong></div>
        <ChevronRight size={18} />
        <div className="gold"><span>Avançado</span><strong>R$ 1.190<small>/mês</small></strong></div>
      </div>
      <ul className="x-check-list">{["Jurimetria avançada e comparação com o mercado", "API pública e webhooks ilimitados", "SSO e auditoria estendida", "White-label completo no portal"].map((x) => <li key={x}><Check size={16} />{x}</li>)}</ul>
      <div className="x-modal-actions"><Button variant="ghost" onClick={onClose}>Agora não</Button><Button variant="primary" onClick={() => flash("Teste de 14 dias do Avançado ativado")}>Testar 14 dias grátis</Button></div>
    </div>{node}
  </Modal>
}

export function LockedFeature({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return <div className="x-locked">
    <div className="x-locked-preview" aria-hidden>{children}</div>
    <div className="x-locked-overlay"><div className="x-upgrade-icon"><Lock size={22} /></div><h3>{title}</h3><p>{text}</p><Button variant="primary" onClick={() => setOpen(true)}>Conhecer o plano Avançado</Button></div>
    {open && <UpgradeModal feature={title} onClose={() => setOpen(false)} />}
  </div>
}

/* ---------- Início: primeiros passos ---------- */
export function OnboardingChecklist({ navigate }: { navigate: (r: string) => void }) {
  const [hidden, setHidden] = useState(false)
  if (hidden) return null
  const steps: [string, string, boolean][] = [
    ["Importar processos pela OAB", "processos", true], ["Convidar a equipe", "equipe", true], ["Conectar o WhatsApp", "integracoes", true],
    ["Configurar a régua de cobrança", "financeiro", false], ["Ativar o portal do cliente", "portal", false], ["Criar o primeiro fluxo automático", "tarefas", false],
  ]
  const done = steps.filter((s) => s[2]).length
  return <Card className="x-onboarding">
    <div className="x-onboarding-head"><div><span className="x-eyebrow">Primeiros passos</span><h2>Seu escritório está {Math.round(done / steps.length * 100)}% configurado</h2><p>Complete os passos para aproveitar tudo o que o Voratissa faz por você.</p></div><Button variant="ghost" onClick={() => setHidden(true)}>Ocultar</Button></div>
    <Progress value={done / steps.length * 100} />
    <div className="x-steps">{steps.map(([label, route, ok]) => <button key={label} className={ok ? "done" : ""} onClick={() => navigate(route)}>{ok ? <CheckCircle2 size={18} /> : <Circle size={18} />}<span>{label}</span>{!ok && <ChevronRight size={16} />}</button>)}</div>
  </Card>
}

/* ---------- Valores judiciais ---------- */
export function JudicialValuesPage() {
  const [tab, setTab] = useState("Acompanhamento")
  const { flash, node } = useFlash()
  const stages: [string, string, [string, string, string][]][] = [
    ["Condenação", "info", [["João Henrique × Banco Litorâneo", "R$ 31.200", "Sentença 07/12"]]],
    ["Depósito judicial", "warning", [["Metalúrgica × Carlos Lima", "R$ 18.450", "Depositado 02/12"], ["Condomínio × Construtora", "R$ 64.000", "Depositado 28/11"]]],
    ["Alvará expedido", "gold", [["Beatriz Nunes × INSS", "R$ 22.870", "Expedido 04/12"]]],
    ["Levantado", "success", [["Ferreira & Lima × Município", "R$ 9.300", "Levantado 01/12"]]],
    ["Repassado", "neutral", [["Paulo Rezende × Seguradora", "R$ 14.600", "Repassado 25/11"]]],
  ]
  return <div className="page">
    <PageTitle title="Valores judiciais" subtitle="Depósitos, alvarás, RPVs e precatórios até o dinheiro chegar ao cliente" action={<Button variant="primary"><Plus size={17} />Registrar valor</Button>} />
    <div className="four-col">
      <XKpi label="Em depósitos judiciais" value="R$ 82.450" note="2 processos" tone="warning" />
      <XKpi label="Alvarás a levantar" value="R$ 22.870" note="1 expedido esta semana" tone="gold" />
      <XKpi label="RPVs e precatórios" value="R$ 418.300" note="7 requisições na carteira" tone="info" />
      <XKpi label="A repassar a clientes" value="R$ 6.510" note="Repasse de Ferreira & Lima" tone="danger" />
    </div>
    <Tabs items={["Acompanhamento", "RPVs e precatórios", "Prestação de contas", "Guias de custas"]} active={tab} onChange={setTab} />
    {tab === "Acompanhamento" && <div className="x-pipeline">{stages.map(([name, tone, items]) => <div key={name} className="x-pipeline-col"><header><Badge tone={tone as "info"}>{name}</Badge><small>{items.length}</small></header>{items.map(([t, v, d]) => <Card key={t} className="x-pipe-card"><strong>{t}</strong><span className="x-money">{v}</span><small>{d}</small></Card>)}</div>)}</div>}
    {tab === "RPVs e precatórios" && <Card><SectionHeading title="Requisições de pagamento" action={<Button>Filtros</Button>} /><Table headers={["Cliente", "Tipo", "Ente devedor", "Orçamento", "Valor", "Previsão", "Status"]} rows={[
      ["Beatriz Nunes Ferreira", "RPV", "INSS · TRF2", "2026", "R$ 38.400", "Jan/2027", <Badge tone="gold">Autorizada</Badge>],
      ["Metalúrgica Capixaba S.A.", "Precatório", "Estado do Espírito Santo", "2027", "R$ 214.900", "Dez/2027", <Badge tone="info">Na fila · nº 112</Badge>],
      ["Ferreira & Lima Comércio", "Precatório", "Município de Vitória", "2027", "R$ 96.300", "Jul/2027", <Badge tone="info">Inscrito</Badge>],
      ["Carlos Menezes", "RPV", "União · TRF2", "2026", "R$ 68.700", "Fev/2027", <Badge tone="warning">Expedida</Badge>],
    ]} /></Card>}
    {tab === "Prestação de contas" && <div className="x-two">
      <Card><SectionHeading title="Extrato · Ferreira & Lima × Município de Vitória" action={<Badge tone="success">Valor levantado</Badge>} />
        {[["Valor levantado (alvará 0004567)", "R$ 9.300,00", ""], ["(-) Honorários de êxito · 25%", "- R$ 2.325,00", "neg"], ["(-) Custas e despesas adiantadas", "- R$ 465,00", "neg"], ["Valor líquido do cliente", "R$ 6.510,00", "total"]].map(([a, b, c]) => <div key={a} className={`metric-row ${c === "total" ? "x-total" : ""}`}><span>{a}</span><strong className={c === "neg" ? "x-neg" : ""}>{b}</strong></div>)}
        <div className="x-row-actions"><Button onClick={() => flash("Prestação de contas publicada no portal do cliente")}><Upload size={16} />Enviar ao portal</Button><Button variant="primary" onClick={() => flash("Pix de R$ 6.510,00 agendado para o cliente")}><Coins size={16} />Repassar via Pix</Button></div>
      </Card>
      <Card><SectionHeading title="Como o cliente vê" /><div className="x-client-view"><span>Alves, Costa & Martins</span><h3>Seu dinheiro foi liberado</h3><p>O valor do processo contra o Município de Vitória foi levantado. Após os descontos combinados em contrato, você receberá:</p><strong>R$ 6.510,00</strong><small>Previsão de crédito: 10/12/2026 via Pix</small></div></Card>
    </div>}
    {tab === "Guias de custas" && <Card><SectionHeading title="Guias de custas e despesas" action={<Button variant="primary" onClick={() => flash("Guia DAM gerada pelo TJES")}><Plus size={16} />Emitir guia</Button>} /><Table headers={["Processo", "Guia", "Tribunal", "Vencimento", "Valor", "Reembolsável", "Status"]} rows={[
      ["0001234-56.2025.8.08.0035", "Preparo de recurso", "TJES", "15/12/2026", "R$ 612,40", "Sim · João Henrique", <Badge tone="warning">A pagar</Badge>],
      ["0027110-15.2022.8.08.0011", "Honorários periciais", "TJES", "03/12/2026", "R$ 3.800,00", "Sim · Condomínio", <Badge tone="success">Paga</Badge>],
      ["0018452-09.2024.5.17.0007", "Depósito recursal", "TRT17", "18/12/2026", "R$ 13.133,46", "Não", <Badge tone="info">Gerada</Badge>],
    ]} /></Card>}
    {node}
  </div>
}

function XKpi({ label, value, note, tone }: { label: string; value: string; note: string; tone: string }) {
  return <Card className="finance-kpi"><span>{label}</span><strong>{value}</strong><small className={tone}>{note}</small></Card>
}

/* ---------- Audiências ---------- */
export function HearingsPage() {
  const [sel, setSel] = useState(0)
  const [checked, setChecked] = useState<number[]>([0, 1])
  const { flash, node } = useFlash()
  const list = [
    ["Hoje · 14:30", "Conciliação", "Beatriz Nunes × INSS", "JF Vitória · 1ª Vara Federal", "Virtual"],
    ["17/12 · 09:00", "Instrução e julgamento", "Metalúrgica × Carlos Eduardo Lima", "7ª Vara do Trabalho de Vitória", "Presencial"],
    ["21/01 · 13:00", "Conciliação", "João Henrique × Banco Litorâneo", "2ª Vara Cível de Vila Velha", "Virtual"],
  ]
  const roteiro = ["Confirmar a data de início da incapacidade com a autora", "Perguntar ao perito sobre o laudo de 2025", "Apresentar proposta de acordo mínima: 80% dos atrasados", "Requerer a juntada do CNIS atualizado"]
  return <div className="page">
    <PageTitle title="Audiências" subtitle="3 nas próximas semanas · 1 hoje" action={<Button variant="primary"><Plus size={17} />Nova audiência</Button>} />
    <div className="x-split">
      <Card className="x-list-card">{list.map((h, i) => <button key={i} className={sel === i ? "active" : ""} onClick={() => setSel(i)}><time>{h[0]}</time><strong>{h[2]}</strong><span>{h[1]} · {h[3]}</span><Badge tone={h[4] === "Virtual" ? "info" : "neutral"}>{h[4]}</Badge></button>)}</Card>
      <div className="x-stack">
        <Card><div className="x-hearing-head"><div><Badge tone="gold">{list[sel][1]}</Badge><h2>{list[sel][2]}</h2><p>{list[sel][0]} · {list[sel][3]}</p></div>{list[sel][4] === "Virtual" ? <Button variant="primary" onClick={() => flash("Abrindo a sala virtual do TRF2")}><Video size={17} />Entrar na sala</Button> : <Button><MapPin size={17} />Ver endereço</Button>}</div></Card>
        <div className="x-two">
          <Card><SectionHeading title="Roteiro da audiência" action={<Button variant="ghost" onClick={() => flash("Roteiro sugerido pela IA a partir dos autos")}><Sparkles size={15} />Sugerir com IA</Button>} />{roteiro.map((r, i) => <label key={r} className="x-check"><input type="checkbox" checked={checked.includes(i)} onChange={() => setChecked(checked.includes(i) ? checked.filter((c) => c !== i) : [...checked, i])} /><span>{r}</span></label>)}</Card>
          <Card><SectionHeading title="Preparação" />{[["Procuração atualizada", true], ["Documentos pessoais da cliente", true], ["Laudo médico particular", true], ["Testemunha: Maria Aparecida (confirmada)", true], ["Proposta de acordo aprovada pela cliente", false]].map(([t, ok]) => <div key={String(t)} className="x-prep"><span className={ok ? "ok" : ""}>{ok ? <Check size={14} /> : "!"}</span>{t}</div>)}</Card>
        </div>
        <Card><SectionHeading title="Ata da audiência" action={<Button onClick={() => flash("A IA vai transcrever a audiência e gerar a ata")}><Mic size={16} />Gravar e gerar ata com IA</Button>} /><p className="x-muted">Durante a audiência, grave o áudio ou cole suas anotações. A IA gera a ata, atualiza a linha do tempo do processo e cria as tarefas combinadas.</p></Card>
      </div>
    </div>{node}
  </div>
}

/* ---------- Diligências e correspondentes ---------- */
export function DiligencesPage() {
  const [open, setOpen] = useState(false)
  const { flash, node } = useFlash()
  return <div className="page">
    <PageTitle title="Diligências e correspondentes" subtitle="Rede de correspondentes em 214 comarcas" action={<Button variant="primary" onClick={() => setOpen(true)}><Plus size={17} />Solicitar diligência</Button>} />
    <div className="four-col"><XKpi label="Em andamento" value="6" note="2 com prazo esta semana" tone="warning" /><XKpi label="Concluídas no mês" value="18" note="100% dentro do prazo" tone="success" /><XKpi label="Gasto no mês" value="R$ 4.380" note="Reembolsável: R$ 3.120" tone="info" /><XKpi label="Avaliação média" value="4,8" note="de 5 estrelas" tone="gold" /></div>
    <Card className="flush x-mt"><Table headers={["Diligência", "Comarca", "Correspondente", "Prazo", "Valor", "Status"]} rows={[
      ["Audiência de instrução · preposto", "Cachoeiro de Itapemirim/ES", "Dr. Luiz Moraes", "17/12/2026", "R$ 450", <Badge tone="info">Aceita</Badge>],
      ["Cópia integral de autos físicos", "Linhares/ES", "Dra. Camila Rocha", "11/12/2026", "R$ 180", <Badge tone="warning">Em execução</Badge>],
      ["Protocolo de petição física", "Belo Horizonte/MG", "Dr. André Pinheiro", "09/12/2026", "R$ 150", <Badge tone="success">Concluída · comprovante anexado</Badge>],
      ["Despacho com o juiz", "São Mateus/ES", "Aguardando aceite", "14/12/2026", "R$ 300", <Badge tone="neutral">Ofertada a 3 correspondentes</Badge>],
    ]} /></Card>
    <SectionHeading title="Correspondentes favoritos" />
    <div className="three-col">{[["Dr. Luiz Moraes", "Sul do ES · 46 diligências", "4,9"], ["Dra. Camila Rocha", "Norte do ES · 31 diligências", "4,8"], ["Dr. André Pinheiro", "Grande BH · 22 diligências", "4,7"]].map(([n, r, s]) => <Card key={n} className="x-person"><Avatar initials={n.split(" ")[1][0] + n.split(" ")[2][0]} /><div><strong>{n}</strong><span>{r}</span></div><Badge tone="gold"><Star size={12} /> {s}</Badge></Card>)}</div>
    {open && <Modal title="Solicitar diligência" onClose={() => setOpen(false)}><div className="modal-body"><div className="form-grid"><Select label="Tipo"><option>Audiência · advogado correspondente</option><option>Audiência · preposto</option><option>Cópia de autos</option><option>Protocolo físico</option></Select><Input label="Comarca" defaultValue="Colatina/ES" /><Input label="Data e hora" defaultValue="18/12/2026 · 10:00" /><Input label="Valor oferecido" defaultValue="R$ 400,00" /></div><p className="x-muted x-mt">A solicitação é enviada aos correspondentes mais bem avaliados da região. O primeiro que aceitar recebe acesso restrito somente a este processo.</p><div className="x-modal-actions"><Button variant="ghost" onClick={() => setOpen(false)}>Cancelar</Button><Button variant="primary" onClick={() => { setOpen(false); flash("Diligência ofertada a 4 correspondentes de Colatina") }}><Send size={16} />Enviar solicitação</Button></div></div></Modal>}
    {node}
  </div>
}

/* ---------- Reuniões gravadas ---------- */
export function MeetingsPage() {
  const [playing, setPlaying] = useState(false)
  const [created, setCreated] = useState(false)
  const { flash, node } = useFlash()
  const transcript: [string, string, string][] = [
    ["00:02", "Dra. Mariana", "João, o banco apresentou a contestação dizendo que a culpa foi sua por ter passado os dados."],
    ["00:41", "João Henrique", "Mas eu nunca passei senha nenhuma. Recebi uma ligação que parecia ser do banco e eles já sabiam tudo de mim."],
    ["01:15", "Dra. Mariana", "Isso é importante. Você tem o print dessa ligação ou o número que ligou?"],
    ["01:28", "João Henrique", "Tenho o print do histórico de chamadas e o protocolo que eu abri no mesmo dia."],
    ["02:03", "Dra. Mariana", "Ótimo. Me mande até sexta. Com isso, a nossa réplica fica muito mais forte."],
  ]
  return <div className="page">
    <PageTitle title="Reuniões" subtitle="Gravação, transcrição e ata automática com IA" action={<label className="btn btn-primary"><Upload size={17} />Enviar gravação<input type="file" accept="audio/*,video/*" hidden onChange={() => flash("Gravação recebida. A transcrição fica pronta em cerca de 2 minutos")} /></label>} />
    <div className="x-split">
      <Card className="x-list-card">{[["Hoje · 09:00", "João Henrique da Silva", "Estratégia da réplica · 24 min", true], ["Ontem · 16:30", "Metalúrgica Capixaba S.A.", "Revisão da carteira trabalhista · 52 min", false], ["03/12 · 10:00", "Beatriz Nunes Ferreira", "Preparação para audiência · 31 min", false]].map(([d, c, s, a]) => <button key={String(c)} className={a ? "active" : ""}><time>{d}</time><strong>{c}</strong><span>{s}</span><Badge tone="success">Ata pronta</Badge></button>)}</Card>
      <div className="x-stack">
        <Card><div className="x-player"><button className="x-play" onClick={() => setPlaying(!playing)} aria-label={playing ? "Pausar" : "Reproduzir"}>{playing ? <Pause size={20} /> : <Play size={20} />}</button><div className="x-wave">{Array.from({ length: 64 }, (_, i) => <i key={i} style={{ height: `${18 + Math.abs(Math.sin(i * 1.7) * 60) + (i % 5) * 4}%` }} className={i < 22 ? "played" : ""} />)}</div><span>08:12 / 24:05</span></div></Card>
        <div className="x-two">
          <Card><SectionHeading title="Transcrição" action={<Badge tone="neutral">2 participantes</Badge>} /><div className="x-transcript">{transcript.map(([t, who, text]) => <div key={t}><time>{t}</time><div><strong>{who}</strong><p>{text}</p></div></div>)}</div></Card>
          <div className="x-stack">
            <Card className="x-ai-card"><div className="ai-summary-title"><Sparkles size={18} /><span>Ata gerada pela IA</span></div><p>Cliente nega ter fornecido senha; relata ligação fraudulenta de número que simulava o banco. Possui print do histórico de chamadas e protocolo de reclamação aberto no mesmo dia. Esses documentos reforçam a tese de falha na prestação do serviço na réplica.</p></Card>
            <Card><SectionHeading title="Tarefas identificadas" />{["Receber print das chamadas e protocolo · até 11/12", "Incluir os novos documentos na réplica", "Enviar ao cliente o resumo da reunião"].map((t) => <div key={t} className="x-prep"><span className={created ? "ok" : ""}>{created ? <Check size={14} /> : <ListChecks size={13} />}</span>{t}</div>)}<div className="x-row-actions"><Button onClick={() => flash("Ata anexada ao processo 0001234-56.2025")}><Paperclip size={16} />Anexar ao processo</Button><Button variant="primary" disabled={created} onClick={() => { setCreated(true); flash("3 tarefas criadas e atribuídas") }}>{created ? "Tarefas criadas" : "Criar tarefas"}</Button></div></Card>
          </div>
        </div>
      </div>
    </div>{node}
  </div>
}

/* ---------- Conhecimento ---------- */
export function KnowledgePage() {
  const [tab, setTab] = useState("Teses")
  const [q, setQ] = useState("")
  const teses = [
    ["Fraude bancária · falha na prestação do serviço", "Cível", "76%", "42", "Súmula 479 do STJ e responsabilidade objetiva"],
    ["Benefício por incapacidade · perícia divergente", "Previdenciário", "72%", "28", "Prevalência do conjunto probatório sobre o laudo isolado"],
    ["Horas extras · cartões britânicos", "Trabalhista", "58%", "37", "Inversão do ônus da prova pela Súmula 338 do TST"],
    ["Execução fiscal · prescrição intercorrente", "Tributário", "81%", "19", "Tema 566 do STJ e contagem após a suspensão"],
  ].filter((t) => (t[0] + t[1] + t[4]).toLowerCase().includes(q.toLowerCase()))
  return <div className="page">
    <PageTitle title="Conhecimento do escritório" subtitle="Teses, peças vencedoras e jurisprudência da sua equipe" action={<Button variant="primary"><Plus size={17} />Nova tese</Button>} />
    <div className="toolbar"><div className="search-field"><Search size={17} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar tese, área ou fundamento..." /></div><Button>Todas as áreas</Button></div>
    <Tabs items={["Teses", "Peças vencedoras", "Jurisprudência salva", "Comparar com o mercado"]} active={tab} onChange={setTab} />
    {tab === "Teses" && <div className="x-grid-2">{teses.map(([t, a, ex, n, f]) => <Card key={t} className="x-thesis"><div className="x-thesis-top"><Badge tone="info">{a}</Badge><span className="x-success">{ex} de êxito · {n} casos</span></div><h3>{t}</h3><p>{f}</p><div className="x-row-actions"><Button variant="ghost"><FileText size={15} />Ver 6 peças</Button><Button><Sparkles size={15} />Redigir com esta tese</Button></div></Card>)}{teses.length === 0 && <p className="x-muted">Nenhuma tese encontrada para "{q}".</p>}</div>}
    {tab === "Peças vencedoras" && <Card className="flush"><Table headers={["Peça", "Processo", "Resultado", "Autor", "Usos"]} rows={[
      ["Réplica · fraude por engenharia social", "0009821-11.2024.8.08.0024", <Badge tone="success">Procedente</Badge>, "Mariana Alves", "14"],
      ["Recurso inominado · negativação indevida", "5002217-40.2023.8.08.0035", <Badge tone="success">Provido</Badge>, "Ana Luiza Martins", "9"],
      ["Contrarrazões · horas extras", "0011034-77.2023.5.17.0003", <Badge tone="success">Mantida</Badge>, "Rafael Costa", "7"],
    ]} /></Card>}
    {tab === "Jurisprudência salva" && <div className="x-stack">{[["STJ · REsp 2.015.732/SP", "Responsabilidade objetiva da instituição financeira por golpe praticado por terceiro que se passa pelo banco."], ["TJES · Apelação 0012345-67.2023.8.08.0024", "Dano moral fixado em R$ 8.000 por transações fraudulentas não reconhecidas pelo correntista."]].map(([t, e]) => <Card key={t} className="x-quote"><Quote size={20} /><div><strong>{t}</strong><p>{e}</p><small>Salvo por Mariana Alves · usado em 3 peças</small></div></Card>)}</div>}
    {tab === "Comparar com o mercado" && <LockedFeature title="Jurimetria de mercado" text="Compare a taxa de êxito das suas teses com milhões de decisões públicas dos tribunais brasileiros."><div className="x-grid-2">{[1, 2, 3, 4].map((i) => <Card key={i}><h3>Tese de mercado</h3><Progress value={40 + i * 10} /></Card>)}</div></LockedFeature>}
  </div>
}

/* ---------- Processo: autos com IA ---------- */
export function ProcessAutosTab() {
  const [asked, setAsked] = useState(true)
  const [q, setQ] = useState("")
  const pecas = [["Petição inicial", "fls. 1–18"], ["Procuração e documentos", "fls. 19–42"], ["Decisão liminar", "fls. 43–45"], ["Contestação do banco", "fls. 46–63"], ["Laudo de análise de transações", "fls. 64–71"]]
  return <div className="x-autos">
    <Card className="x-autos-index"><SectionHeading title="Autos completos" action={<Badge tone="success">Sincronizado</Badge>} /><p className="x-muted">71 páginas baixadas do TJES hoje às 10:34</p>{pecas.map(([p, f], i) => <button key={p} className={i === 3 ? "active" : ""}><FileText size={16} /><span>{p}</span><small>{f}</small></button>)}</Card>
    <Card className="x-autos-chat"><SectionHeading title="Pergunte aos autos" action={<Badge tone="gold"><Sparkles size={12} /> IA</Badge>} />
      {asked && <div className="x-chat">
        <div className="x-msg me">O banco juntou algum documento que prove que o João forneceu a senha?</div>
        <div className="x-msg ai"><p>Não. A contestação <strong>afirma</strong> que o cliente compartilhou os dados (fls. 51), mas o único documento juntado é um relatório interno de transações (fls. 64–71), que mostra os acessos e <strong>não indica</strong> quem forneceu as credenciais.</p><div className="x-cites"><button>fls. 51 · Contestação</button><button>fls. 64 · Laudo de transações</button></div></div>
      </div>}
      <div className="x-chat-input"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex.: o que o juiz decidiu na liminar?" /><Button variant="primary" onClick={() => { setAsked(true); setQ("") }}><Send size={16} /></Button></div>
    </Card>
  </div>
}

/* ---------- Processo: comentários e menções ---------- */
export function ProcessCommentsTab() {
  const [items, setItems] = useState([
    ["AM", "Ana Luiza Martins", "há 2h", "@Mariana Alves, separei os extratos de agosto. Acho que vale pedir a inversão do ônus da prova na réplica."],
    ["MA", "Mariana Alves", "há 1h", "Boa, @Ana Luiza Martins. Inclua também o protocolo da reclamação. @Pedro Henrique Souza, pode montar a minuta até quinta?"],
    ["PS", "Pedro Henrique Souza", "há 40 min", "Combinado, minuta na quinta pela manhã."],
  ])
  const [text, setText] = useState("")
  const render = (t: string) => t.split(/(@[A-ZÁÉÍÓÚ][\wà-ú]+ [A-ZÁÉÍÓÚ][\wà-ú]+(?: [A-ZÁÉÍÓÚ][\wà-ú]+)?)/).map((p, i) => p.startsWith("@") ? <mark key={i} className="x-mention">{p}</mark> : p)
  return <Card><SectionHeading title="Comentários da equipe" action={<Badge tone="neutral">Visível só para a equipe</Badge>} />
    <div className="x-comments">{items.map(([i, n, t, c], k) => <div key={k}><Avatar initials={i} small /><div><strong>{n} <small>{t}</small></strong><p>{render(c)}</p></div></div>)}</div>
    <div className="x-chat-input"><AtSign size={18} /><input value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva um comentário e use @ para mencionar alguém..." /><Button variant="primary" onClick={() => { if (text.trim()) { setItems([...items, ["MA", "Mariana Alves", "agora", text]]); setText("") } }}>Comentar</Button></div>
  </Card>
}

/* ---------- Processo: peticionamento ---------- */
export function ProtocolModal({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState(1)
  return <Modal title="Protocolar petição no tribunal" onClose={onClose} wide><div className="modal-body">
    <div className="x-stepper">{["Peça e anexos", "Assinatura digital", "Protocolo"].map((s, i) => <span key={s} className={step > i ? "on" : ""}><b>{step > i + 1 ? <Check size={14} /> : i + 1}</b>{s}</span>)}</div>
    {step === 1 && <div className="x-stack"><Select label="Tipo de petição"><option>Réplica à contestação</option></Select><div className="x-file"><FileText size={18} /><div><strong>Réplica · João Henrique × Banco Litorâneo.pdf</strong><span>14 páginas · aprovada por Mariana Alves</span></div><Badge tone="success">PDF/A válido</Badge></div><div className="x-file"><Paperclip size={18} /><div><strong>Print do histórico de chamadas.pdf</strong><span>Anexo · 2 páginas</span></div><Badge tone="success">Até 5 MB</Badge></div></div>}
    {step === 2 && <div className="x-sign"><KeyRound size={28} /><h3>Certificado A3 · Mariana Alves</h3><p>OAB/ES 12.345 · ICP-Brasil · válido até 08/2027</p><Badge tone="success">Token conectado</Badge></div>}
    {step === 3 && <div className="x-sign"><CheckCircle2 size={34} className="x-success" /><h3>Petição protocolada no PJe · TJES</h3><p>Recibo nº 2026120814523 · 08/12/2026 às 21:41. O comprovante foi anexado à linha do tempo e o prazo de réplica foi baixado.</p></div>}
    <div className="x-modal-actions">{step < 3 ? <><Button variant="ghost" onClick={onClose}>Cancelar</Button><Button variant="primary" onClick={() => setStep(step + 1)}>{step === 1 ? "Assinar" : "Protocolar agora"}</Button></> : <Button variant="primary" onClick={onClose}>Concluir</Button>}</div>
  </div></Modal>
}

/* ---------- Documentos: revisão e aprovação ---------- */
export function DocReviewsTab() {
  const { flash, node } = useFlash()
  const [approved, setApproved] = useState(false)
  return <div className="x-review">
    <Card><SectionHeading title="Réplica · João Henrique × Banco Litorâneo" action={<Badge tone={approved ? "success" : "warning"}>{approved ? "Aprovada" : "Aguardando sua revisão"}</Badge>} />
      <div className="x-flow">{[["PS", "Pedro Henrique", "Redigiu · v1", true], ["AM", "Ana Luiza Martins", "Revisou · v2", true], ["MA", "Mariana Alves", approved ? "Aprovou · v2" : "Aprovação final", approved]].map(([i, n, s, ok]) => <div key={String(n)} className={ok ? "done" : "current"}><Avatar initials={String(i)} small /><div><strong>{n}</strong><span>{s}</span></div></div>)}</div>
      <SectionHeading title="O que mudou da v1 para a v2" />
      <div className="x-diff"><p>Ocorre que o autor <del>forneceu seus dados ao fraudador</del> <ins>foi vítima de golpe por engenharia social, sem fornecer senha</ins>, conforme protocolo de reclamação aberto no mesmo dia.</p><p>Requer a <ins>inversão do ônus da prova, nos termos do art. 6º, VIII, do CDC, e a</ins> condenação do réu ao pagamento de indenização.</p></div>
      <div className="x-row-actions"><Button onClick={() => flash("Devolvida para Ana Luiza com seus comentários")}><Undo2 size={16} />Pedir ajustes</Button><Button variant="primary" disabled={approved} onClick={() => { setApproved(true); flash("Peça aprovada e liberada para protocolo") }}><Check size={16} />Aprovar</Button></div>
    </Card>
    <Card><SectionHeading title="Comentários na peça" />{[["AM", "Ana Luiza", "§ 3 · Sugiro citar a Súmula 479 do STJ aqui."], ["MA", "Mariana", "§ 5 · Ajustar o valor do dano moral para R$ 15 mil."]].map(([i, n, c]) => <div key={c} className="x-comment-mini"><Avatar initials={i} small /><div><strong>{n}</strong><p>{c}</p></div></div>)}<SectionHeading title="Fila de revisão" />{[["Contrarrazões · Metalúrgica", "Rafael Costa", "warning"], ["Recurso · Beatriz Nunes", "Ana Luiza", "info"]].map(([d, p, t]) => <div key={d} className="metric-row"><span>{d}</span><Badge tone={t as "info"}>{p}</Badge></div>)}</Card>
    {node}
  </div>
}

/* ---------- Clientes: agendamento e triagem ---------- */
export function SchedulingTab() {
  const [slot, setSlot] = useState("")
  const { flash, node } = useFlash()
  return <div className="x-two">
    <Card><SectionHeading title="Sua página de agendamento" action={<Badge tone="success">Ativa</Badge>} />
      <div className="x-link"><Link2 size={16} /><span>agenda.acmadv.com.br/mariana</span><Button variant="ghost" onClick={() => { try { navigator.clipboard.writeText("https://agenda.acmadv.com.br/mariana") } catch { /* sem acesso */ } flash("Link copiado") }}><Copy size={15} />Copiar</Button></div>
      {[["Consulta inicial", "45 min · R$ 250 · Pix antecipado"], ["Retorno de cliente", "30 min · gratuito"], ["Reunião por vídeo", "30 min · Google Meet automático"]].map(([t, d]) => <div key={t} className="metric-row"><span><strong>{t}</strong><br /><small className="x-muted">{d}</small></span><Badge tone="info">Ativo</Badge></div>)}
      <p className="x-muted x-mt">Agendamentos entram direto na agenda da advogada e no funil de captação, com lembrete automático por WhatsApp.</p>
    </Card>
    <Card className="x-public"><span className="x-eyebrow">Como o cliente vê</span><h3>Agende sua consulta com a Dra. Mariana Alves</h3><p>Escolha um horário · quinta-feira, 10/12</p><div className="x-slots">{["09:00", "10:30", "14:00", "15:30", "17:00"].map((s) => <button key={s} className={slot === s ? "active" : ""} onClick={() => setSlot(s)}>{s}</button>)}</div><Button variant="primary" disabled={!slot} onClick={() => flash(`Consulta agendada para 10/12 às ${slot}`)}><CalendarClock size={16} />{slot ? `Confirmar ${slot}` : "Escolha um horário"}</Button></Card>
    {node}
  </div>
}

export function IntakeTab() {
  return <div className="x-two">
    <Card><SectionHeading title="Formulário de triagem" action={<Button variant="ghost"><Link2 size={15} />Copiar link</Button>} />
      {["Qual é o seu problema? (opções por área)", "Quando aconteceu?", "Você tem documentos? (envio de arquivos)", "Já tem processo em andamento?", "Melhor forma de contato"].map((q, i) => <div key={q} className="x-field-row"><b>{i + 1}</b><span>{q}</span></div>)}
      <p className="x-muted x-mt">As respostas viram um lead no funil, já classificado pela IA por área e urgência.</p>
    </Card>
    <Card><SectionHeading title="Últimas respostas" />{[["Renata Oliveira", "Consumidor · voo cancelado", "Alta", "warning"], ["Marcos Teixeira", "Trabalhista · demissão sem acerto", "Alta", "warning"], ["Lúcia Faria", "Família · revisão de pensão", "Média", "info"]].map(([n, d, u, t]) => <div key={n} className="x-lead"><Avatar initials={n.split(" ").map((x) => x[0]).join("")} small /><div><strong>{n}</strong><span>{d}</span></div><Badge tone={t as "info"}>Urgência {u}</Badge></div>)}</Card>
  </div>
}

/* ---------- Atendimento: e-mail ---------- */
export function EmailInbox() {
  const [sel, setSel] = useState(0)
  const mails = [
    ["Metalúrgica Capixaba S.A.", "Documentos da reclamação trabalhista", "Seguem os cartões de ponto de 2023 e os recibos de pagamento solicitados...", "08:12", "0018452-09.2024"],
    ["Banco Litorâneo · Jurídico", "Proposta de acordo · processo 0001234", "Em nome do Banco Litorâneo, apresentamos proposta de acordo no valor de...", "Ontem", "0001234-56.2025"],
    ["Condomínio Praia Azul", "Ata da assembleia", "Conforme conversamos, segue a ata da assembleia que aprovou a proposta...", "Ontem", "0027110-15.2022"],
  ]
  return <div className="x-mail">
    <Card className="x-list-card">{mails.map((m, i) => <button key={i} className={sel === i ? "active" : ""} onClick={() => setSel(i)}><time>{m[3]}</time><strong>{m[0]}</strong><span>{m[1]}</span></button>)}</Card>
    <Card><div className="x-mail-head"><div><h2>{mails[sel][1]}</h2><p>{mails[sel][0]} · {mails[sel][3]}</p></div><Badge tone="info">Vinculado a {mails[sel][4]}</Badge></div><p className="x-mail-body">{mails[sel][2]}</p><div className="x-file"><Paperclip size={18} /><div><strong>anexos.pdf</strong><span>Salvo automaticamente na pasta do processo</span></div></div><div className="x-ai-suggest"><Sparkles size={16} /><div><strong>Resposta sugerida pela IA</strong><p>Recebido, obrigado. Vamos analisar os documentos e retornamos até sexta-feira com os próximos passos.</p></div><Button>Usar</Button></div></Card>
  </div>
}

/* ---------- Processos administrativos ---------- */
export function AdminProcessesTable() {
  return <Card className="flush"><Table headers={["Protocolo", "Cliente", "Órgão", "Tipo", "Situação", "Próximo passo"]} rows={[
    ["NB 712.448.903-1", "Beatriz Nunes Ferreira", "INSS · Meu INSS", "Benefício por incapacidade", <Badge tone="warning">Em análise · 62 dias</Badge>, "Cobrar análise na ouvidoria"],
    ["13116.722190/2026-11", "Ferreira & Lima Comércio", "Receita Federal · e-CAC", "Impugnação de auto de infração", <Badge tone="info">Aguardando julgamento DRJ</Badge>, "Acompanhar pauta"],
    ["PROCON-ES 2026/08841", "João Henrique da Silva", "Procon-ES", "Reclamação de consumo", <Badge tone="success">Encerrada · sem acordo</Badge>, "Usar como prova no processo"],
  ]} /></Card>
}

/* ---------- Relatórios: metas ---------- */
export function GoalsTab() {
  return <div className="x-two">
    <Card><SectionHeading title="Metas de dezembro" />{[["Receita do escritório", "R$ 84,2 mil de R$ 110 mil", 77], ["Novos clientes", "12 de 15", 80], ["Prazos cumpridos com 2 dias de folga", "94% de 95%", 99], ["Horas faturáveis", "92h de 120h", 77]].map(([t, d, v]) => <div key={String(t)} className="person-progress"><div><span>{t}</span><strong>{d}</strong></div><Progress value={Number(v)} /></div>)}</Card>
    <Card><SectionHeading title="Ranking do mês" action={<Badge tone="neutral">Opcional · visível à equipe</Badge>} />{[["AM", "Ana Luiza Martins", "36h faturáveis · 14 peças", "1º"], ["MA", "Mariana Alves", "32h faturáveis · 4 novos clientes", "2º"], ["RC", "Rafael Costa", "28h faturáveis · 11 peças", "3º"], ["PS", "Pedro Henrique Souza", "24h · 9 minutas", "4º"]].map(([i, n, d, p]) => <div key={n} className="x-lead"><Avatar initials={i} small /><div><strong>{n}</strong><span>{d}</span></div><Badge tone={p === "1º" ? "gold" : "neutral"}>{p}</Badge></div>)}</Card>
  </div>
}

/* ---------- Configurações: campos e aparência ---------- */
export function CustomFieldsTab() {
  return <div className="x-two">
    <Card><SectionHeading title="Campos personalizados" action={<Button variant="primary"><Plus size={16} />Novo campo</Button>} /><Table headers={["Campo", "Tipo", "Aparece em"]} rows={[["NB do benefício", "Texto", "Previdenciário"], ["Data de admissão", "Data", "Trabalhista"], ["Valor do débito fiscal", "Moeda", "Tributário"], ["Origem do cliente", "Lista", "Todos"]]} /></Card>
    <Card><SectionHeading title="Tipos de ação e fluxos padrão" />{[["Indenização por dano moral", "Fluxo: inicial → réplica → audiência"], ["Benefício por incapacidade", "Fluxo: requerimento → perícia → recurso"], ["Reclamação trabalhista", "Fluxo: inicial → audiência una → recurso"]].map(([t, d]) => <div key={t} className="metric-row"><span><strong>{t}</strong><br /><small className="x-muted">{d}</small></span><ChevronRight size={16} /></div>)}</Card>
  </div>
}

export function AppearanceTab({ theme, setTheme }: { theme: string; setTheme: (t: string) => void }) {
  return <Card><SectionHeading title="Aparência" /><div className="x-themes">{[["claro", "Claro", "Fundo marfim e cartões brancos"], ["escuro", "Escuro", "Navy profundo, ideal à noite"], ["contraste", "Alto contraste", "Mais legibilidade e bordas fortes"]].map(([k, t, d]) => <button key={k} className={theme === k ? "active" : ""} onClick={() => setTheme(k)}><div className={`x-theme-preview ${k}`}><i /><i /><i /></div><strong>{t}</strong><span>{d}</span></button>)}</div><p className="x-muted x-mt">Atalho: pressione <kbd>T</kbd> em qualquer tela para alternar entre claro e escuro.</p></Card>
}

/* ---------- Novidades e atalhos ---------- */
export function ChangelogContent() {
  return <div className="x-changelog">{[
    ["Esta semana", "Leitura dos autos com IA", "Pergunte qualquer coisa sobre o processo e a IA responde citando as folhas."],
    ["Esta semana", "Valores judiciais", "Acompanhe depósitos, alvarás, RPVs e precatórios até o repasse ao cliente."],
    ["Semana passada", "Reuniões com ata automática", "Envie a gravação e receba transcrição, ata e tarefas prontas."],
    ["Novembro", "Revisão de peças", "Fluxo estagiário → advogado → sócio, com comparação de versões."],
  ].map(([d, t, x]) => <div key={t}><Badge tone="gold">{d}</Badge><strong>{t}</strong><p>{x}</p></div>)}</div>
}

export function ShortcutsContent() {
  return <div className="x-shortcuts modal-body">{[["Ctrl / ⌘ + K", "Buscar e executar comandos"], ["N", "Criar novo item"], ["I", "Abrir a Voratissa IA"], ["T", "Alternar tema claro/escuro"], ["?", "Ver estes atalhos"], ["Esc", "Fechar janelas"]].map(([k, d]) => <div key={k}><kbd>{k}</kbd><span>{d}</span></div>)}</div>
}

/* ---------- IA: conversa de exemplo ---------- */
export function AiConversation() {
  const [undone, setUndone] = useState<number[]>([])
  return <div className="x-ai-convo">
    <div className="x-msg me">Cadastre o prazo de réplica do processo do João Henrique e avise o cliente.</div>
    <div className="x-msg ai"><p>Pronto. Fiz duas ações:</p>
      {[["Prazo criado: Réplica à contestação", "Vence 19/01/2027 · 15 dias úteis · responsável Mariana Alves", CalendarClock], ["Mensagem enviada ao cliente no WhatsApp", "\"João, o banco apresentou a defesa. Estamos preparando a resposta.\"", MessageSquare]].map(([t, d, I], i) => {
        const Icon = I as typeof CalendarClock
        return <div key={String(t)} className={`x-action ${undone.includes(i) ? "undone" : ""}`}><Icon size={18} /><div><strong>{undone.includes(i) ? "Desfeito · " : ""}{String(t)}</strong><span>{String(d)}</span></div>{!undone.includes(i) && <Button variant="ghost" onClick={() => setUndone([...undone, i])}><Undo2 size={15} />Desfazer</Button>}</div>
      })}
    </div>
  </div>
}

/* ---------- Painel Growthfy ---------- */
export function GrowthfyAdminPage() {
  const mrr = [18.2, 24.6, 31.9, 39.4, 47.8, 58.3]
  return <div className="page">
    <div className="x-internal"><ShieldCheck size={16} />Painel interno da Growthfy Tech · visível só para a equipe Voratissa</div>
    <PageTitle title="Painel Growthfy" subtitle="Saúde do negócio Voratissa · dezembro de 2026" action={<Button><Download size={17} />Exportar</Button>} />
    <div className="four-col"><XKpi label="MRR" value="R$ 58.300" note="+22% no mês" tone="success" /><XKpi label="Escritórios pagantes" value="84" note="+11 este mês" tone="info" /><XKpi label="Em teste grátis" value="37" note="Conversão de 31%" tone="gold" /><XKpi label="Churn mensal" value="1,8%" note="2 cancelamentos" tone="danger" /></div>
    <div className="finance-grid">
      <Card><SectionHeading title="Receita recorrente (MRR)" /><div className="x-bars">{mrr.map((v, i) => <div key={i}><span style={{ height: `${(v / 60) * 100}%` }}><b>R$ {v.toFixed(1).replace(".", ",")} mil</b></span><small>{["Jul", "Ago", "Set", "Out", "Nov", "Dez"][i]}</small></div>)}</div></Card>
      <Card><SectionHeading title="Planos ativos" />{[["Pequeno", 41, "R$ 15.990"], ["Médio", 33, "R$ 27.390"], ["Grande", 10, "R$ 14.920"]].map(([p, n, v]) => <div key={String(p)} className="person-progress"><div><span>{p} · {n} escritórios</span><strong>{v}</strong></div><Progress value={Number(n) / 84 * 100} /></div>)}</Card>
    </div>
    <Card className="flush x-mt"><Table headers={["Escritório", "Plano", "Usuários", "Processos", "MRR", "Saúde", "Status"]} rows={[
      ["Alves, Costa & Martins", "Médio · Profissional", "5", "142", "R$ 689", <Badge tone="success">Ótima · uso diário</Badge>, <Badge tone="success">Em dia</Badge>],
      ["Siqueira Advocacia", "Pequeno · Essencial", "2", "48", "R$ 189", <Badge tone="warning">Baixo uso · 9 dias</Badge>, <Badge tone="success">Em dia</Badge>],
      ["Barros & Lemos Associados", "Grande · Avançado", "28", "1.204", "R$ 2.490", <Badge tone="success">Ótima</Badge>, <Badge tone="danger">Fatura vencida</Badge>],
      ["Oliveira Previdenciário", "Teste grátis", "1", "63", "—", <Badge tone="info">Importou processos</Badge>, <Badge tone="gold">Teste · 3 dias</Badge>],
    ]} /></Card>
    <p className="x-muted x-mt">Números de exemplo para o protótipo.</p>
  </div>
}

export const extraIcons = { Gavel, MapPin, Mic, BookOpen, Coins, Inbox, Mail, UsersRound, ClipboardList, FileSignature, Landmark }
