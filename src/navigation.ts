import {
  Activity, BadgeHelp, Banknote, BriefcaseBusiness, Building2, Calculator, CalendarDays,
  ChartNoAxesCombined, CircleUserRound, FileText, FolderKanban, Gavel, Handshake, House,
  Landmark, LayoutGrid, LockKeyhole, MessageCircle, Plug, ReceiptText, Scale, Settings,
  ShieldCheck, Sparkles, UsersRound, WalletCards, Gavel as GavelIcon, MapPin, Mic, Coins, BookOpen,
  Gauge,
} from "lucide-react"

export const navGroups = [
  { label: "Trabalho", items: [
    ["Início", "inicio", House], ["Processos", "processos", Scale], ["Publicações", "publicacoes", Landmark],
    ["Prazos e Agenda", "agenda", CalendarDays], ["Audiências", "audiencias", GavelIcon], ["Tarefas", "tarefas", LayoutGrid], ["Diligências", "diligencias", MapPin],
  ]},
  { label: "Relacionamento", items: [
    ["Clientes", "clientes", UsersRound], ["Atendimento", "atendimento", MessageCircle], ["Portal do Cliente", "portal", CircleUserRound], ["Reuniões", "reunioes", Mic],
  ]},
  { label: "Escritório", items: [
    ["Documentos", "documentos", FileText], ["Financeiro", "financeiro", Banknote], ["Valores judiciais", "valores", Coins], ["Cálculos", "calculos", Calculator],
    ["Relatórios e BI", "relatorios", ChartNoAxesCombined], ["Jurimetria", "jurimetria", Gauge], ["Jurídico Empresarial", "empresarial", BriefcaseBusiness], ["Conhecimento", "conhecimento", BookOpen],
  ]},
  { label: "Administração", items: [
    ["Equipe", "equipe", UsersRound], ["Segurança e LGPD", "seguranca", ShieldCheck], ["Integrações", "integracoes", Plug],
    ["Configurações", "configuracoes", Settings], ["Plano", "plano", WalletCards],
  ]},
]

export const extraRoutes = {
  ajuda: BadgeHelp, ia: Sparkles, login: LockKeyhole, onboarding: Building2, processo: FolderKanban,
  "novo-processo": Gavel, contrato: ReceiptText, captacao: Handshake, api: Activity,
}

/** Telas do menu que dependem de um recurso do plano. */
export const RECURSO_DA_ROTA: Record<string, string> = { portal: "portal", atendimento: "whatsapp", relatorios: "bi", jurimetria: "jurimetria" }
