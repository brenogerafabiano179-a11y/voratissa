import { useState } from "react"
import { AppShell } from "./components/AppShell"
import { AuthPage, OnboardingPage } from "./pages/AuthPages"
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
  if (route === "login") return <AuthPage navigate={setRoute} />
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
