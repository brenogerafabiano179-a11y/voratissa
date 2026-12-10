import { useState } from "react"
import { AppShell } from "./components/AppShell"
import { AuthPage, OnboardingPage } from "./pages/AuthPages"
import { CarregandoPage, DefinirSenhaPage, SemAcessoPage } from "./pages/AuthScreens"
import { useSessao } from "./lib/sessao"
import { HomePage } from "./pages/HomePage"
import { ProcessPage, ProcessesPage, PublicationsPage } from "./pages/ProcessPages"
import { AgendaPage, TasksPage } from "./pages/ProductivityPages"
import { AtendimentoPage, ClientsPage, PortalPage } from "./pages/RelationshipPages"
import { CalculationsPage, DocumentsPage, FinancePage } from "./pages/OfficePages"
import { BusinessPage, ReportsPage } from "./pages/InsightsPages"
import { AdminPage } from "./pages/AdminPages"
import { AiPage, HelpPage } from "./pages/SupportPages"
import { DiligencesPage, GrowthfyAdminPage, HearingsPage, JudicialValuesPage, KnowledgePage, MeetingsPage } from "./pages/Extensions"

export default function App() {
  const [route, setRoute] = useState("inicio")
  const { carregando, sessao, perfil, demo, definirSenha } = useSessao()
  if (carregando) return <CarregandoPage />
  if (definirSenha) return <DefinirSenhaPage />
  if (!sessao && !demo) return <AuthPage onCadastrado={() => setRoute("onboarding")} />
  if (sessao && !demo) {
    if (!perfil?.escritorio) return <SemAcessoPage motivo="Sua conta não está ligada a um escritório ativo" />
    if (perfil.escritorio.status === "inactive" || perfil.escritorio.status === "suspended") return <SemAcessoPage motivo="O período de teste deste escritório terminou" />
  }
  if (route === "onboarding") return <OnboardingPage navigate={setRoute} />

  const content = (() => {
    switch (route) {
      case "inicio": return <HomePage navigate={setRoute} />
      case "processos": return <ProcessesPage navigate={setRoute} />
      case "novo-processo": return <ProcessesPage navigate={setRoute} openNew />
      case "processo": return <ProcessPage />
      case "publicacoes": return <PublicationsPage />
      case "agenda": return <AgendaPage />
      case "tarefas": return <TasksPage />
      case "clientes": case "captacao": return <ClientsPage />
      case "atendimento": return <AtendimentoPage />
      case "portal": return <PortalPage />
      case "documentos": case "contrato": return <DocumentsPage />
      case "financeiro": return <FinancePage />
      case "calculos": return <CalculationsPage />
      case "relatorios": return <ReportsPage />
      case "empresarial": return <BusinessPage />
      case "ajuda": return <HelpPage navigate={setRoute} />
      case "ia": return <AiPage />
      case "valores": return <JudicialValuesPage />
      case "audiencias": return <HearingsPage />
      case "diligencias": return <DiligencesPage />
      case "reunioes": return <MeetingsPage />
      case "conhecimento": return <KnowledgePage />
      case "growthfy": return <GrowthfyAdminPage />
      case "equipe": case "seguranca": case "integracoes": case "api": case "configuracoes": case "plano": return <AdminPage route={route} navigate={setRoute} />
      default: return <HomePage navigate={setRoute} />
    }
  })()
  return <AppShell route={route} navigate={setRoute}>{content}</AppShell>
}
