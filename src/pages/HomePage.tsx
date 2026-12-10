import { ArrowUpRight, CalendarClock, ChevronRight, Clock3, CircleDollarSign, FileWarning, Scale, Sparkles, UsersRound } from "lucide-react"
import { Badge, Button, Card, PageTitle, Progress, SectionHeading } from "../components/ui"
import { mainProcess } from "../data"
import { OnboardingChecklist } from "./Extensions"
import { useIdentidade } from "../lib/sessao"

const saudacao = () => { const h = new Date().getHours(); return h < 12 ? "Bom dia" : h < 18 ? "Boa tarde" : "Boa noite" }
const hojeExtenso = () => { const t = new Date().toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" }); return t.charAt(0).toUpperCase() + t.slice(1) }

export function HomePage({ navigate }: { navigate: (route: string) => void }) {
  const eu = useIdentidade()
  const kpis = [
    ["Prazos fatais", "3", "2 nos próximos 7 dias", "danger", FileWarning],
    ["Publicações não lidas", "12", "4 classificadas como urgentes", "warning", Scale],
    ["Audiências", "2", "Esta semana", "info", UsersRound],
    ["Recebido no mês", "R$ 84,2 mil", "+12,4% vs. novembro", "success", CircleDollarSign],
    ["Honorários em atraso", "R$ 18,9 mil", "6 cobranças", "warning", Clock3],
  ] as const
  return <div className="page">
    <PageTitle title={`${saudacao()}, ${eu.primeiroNome}`} subtitle={hojeExtenso() + (eu.cidade ? ` · ${eu.cidade}` : "")} action={<Button onClick={() => navigate("agenda")}>Ver agenda completa <ChevronRight size={17} /></Button>} />
    <Card className="priority-banner"><div className="priority-icon"><Sparkles size={22} /></div><div><span>Prioridades de hoje · geradas pela IA</span><h2>Você tem 2 prazos críticos e uma audiência às 14h30.</h2><p>Recomendo revisar a contestação de João Henrique antes das 11h. O prazo considera o recesso forense.</p></div><Button variant="primary" onClick={() => navigate("ia")}>Organizar meu dia</Button></Card>
    <OnboardingChecklist navigate={navigate} />
    <div className="kpi-grid">{kpis.map(([label, value, note, tone, Icon]) => <Card key={label} className="kpi-card" onClick={() => navigate(label.includes("Recebido") || label.includes("Honorários") ? "financeiro" : label.includes("Publicações") ? "publicacoes" : "agenda")}><div className={`kpi-icon ${tone}`}><Icon size={20} /></div><span>{label}</span><strong>{value}</strong><small>{note}</small></Card>)}</div>
    <div className="dashboard-grid">
      <Card className="today-card"><SectionHeading title="Agenda de hoje" action={<Badge tone="info">5 compromissos</Badge>} /><div className="timeline">
        <button><time>09:00</time><i className="gold" /><div><strong>Reunião com Metalúrgica Capixaba</strong><span>Revisão da estratégia trabalhista · Sala 2</span></div><Badge tone="neutral">Concluída</Badge></button>
        <button><time>11:00</time><i className="danger" /><div><strong>Prazo: juntar documentos</strong><span>{mainProcess.number}</span></div><Badge tone="danger">Fatal</Badge></button>
        <button><time>14:30</time><i className="info" /><div><strong>Audiência de conciliação</strong><span>Beatriz Nunes × INSS · JF Vitória</span></div><Badge tone="info">Vídeo</Badge></button>
        <button><time>17:00</time><i className="success" /><div><strong>Revisão semanal da equipe</strong><span>Google Meet · 45 minutos</span></div><Badge tone="neutral">Interno</Badge></button>
      </div></Card>
      <Card className="revenue-card"><SectionHeading title="Receita nos últimos 6 meses" action={<Button variant="ghost">Ver financeiro <ArrowUpRight size={16} /></Button>} /><div className="chart-summary"><div><span>Receita acumulada</span><strong>R$ 487.600</strong></div><Badge tone="success">+18,2%</Badge></div><div className="bar-chart">{[48, 66, 57, 78, 68, 92].map((v, i) => <div key={i}><span style={{ height: `${v}%` }} /><small>{["Jul", "Ago", "Set", "Out", "Nov", "Dez"][i]}</small></div>)}</div></Card>
      <Card><SectionHeading title="Movimentações recentes" /><div className="activity-list">{[
        ["Processo atualizado", "Sentença publicada em João Henrique × Banco Litorâneo", "há 18 min", "warning"],
        ["Documento assinado", "Contrato de honorários · Beatriz Nunes Ferreira", "há 42 min", "success"],
        ["Nova mensagem", "Condomínio Praia Azul enviou um documento", "há 1h", "info"],
        ["Pagamento recebido", "Metalúrgica Capixaba · R$ 4.800,00", "há 2h", "success"],
      ].map(([title, text, time, tone]) => <button key={title}><i className={tone} /><div><strong>{title}</strong><span>{text}</span></div><small>{time}</small></button>)}</div></Card>
      <Card className="ai-summary-card"><div className="ai-summary-title"><Sparkles size={20} /><span>Resumo do dia pela IA</span></div><h3>Seu foco deve estar nos prazos.</h3><p>Há uma publicação trabalhista com risco alto que ainda não foi atribuída. A receita do mês está acima da meta, mas seis parcelas vencidas merecem atenção.</p><div className="summary-progress"><span>Dia organizado</span><strong>72%</strong></div><Progress value={72} /><Button variant="secondary" onClick={() => navigate("ia")}>Conversar com a IA</Button></Card>
    </div>
  </div>
}
