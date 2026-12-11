import { useEffect, useState } from "react"
import { AppShell } from "./components/AppShell"
import { AuthPage, OnboardingPage } from "./pages/AuthPages"
import { CarregandoPage, DefinirSenhaPage, SemAcessoPage } from "./pages/AuthScreens"
import { useSessao } from "./lib/sessao"
import { Ajuda } from "./real/Apoio"
import { Importar } from "./real/Importar"
import { Agenda, FichaProcesso, Inicio, Processos, Publicacoes, Tarefas } from "./real/Trabalho"
import { Atendimento, Clientes, FichaCliente, Portal, Reunioes } from "./real/Relacionamento"
import { Audiencias, Calculos, Conhecimento, Diligencias, Documentos, Empresarial, Financeiro, Relatorios, ValoresJudiciais } from "./real/Escritorio"
import { Configuracoes, Equipe, Integracoes, PaginaIA, PainelGrowthfy, Plano, Seguranca } from "./real/Admin"

export default function App() {
  const [route, setRoute] = useState("inicio")
  const { carregando, sessao, perfil, definirSenha } = useSessao()
  useEffect(() => { window.scrollTo(0, 0); document.querySelector(".content")?.scrollTo(0, 0) }, [route])
  if (carregando) return <CarregandoPage />
  if (definirSenha) return <DefinirSenhaPage />
  if (!sessao) return <AuthPage onCadastrado={() => setRoute("onboarding")} />
  if (!perfil?.escritorio) return <SemAcessoPage motivo="Sua conta não está ligada a um escritório ativo" />
  if (perfil.escritorio.status === "inactive" || perfil.escritorio.status === "suspended") return <SemAcessoPage motivo="O período de teste deste escritório terminou" />
  if (route === "onboarding") return <OnboardingPage navigate={setRoute} />

  const [base, id] = route.split("/")
  const content = (() => {
    switch (base) {
      case "inicio": return <Inicio navigate={setRoute} />
      case "processos": return <Processos navigate={setRoute} />
      case "novo-processo": return <Processos navigate={setRoute} abrirNovo />
      case "processo": return id ? <FichaProcesso key={id} id={id} navigate={setRoute} /> : <Processos navigate={setRoute} />
      case "publicacoes": return <Publicacoes navigate={setRoute} />
      case "agenda": return <Agenda />
      case "tarefas": return <Tarefas />
      case "clientes": case "captacao": return <Clientes navigate={setRoute} />
      case "cliente": return id ? <FichaCliente key={id} id={id} navigate={setRoute} /> : <Clientes navigate={setRoute} />
      case "atendimento": return <Atendimento navigate={setRoute} />
      case "portal": return <Portal navigate={setRoute} />
      case "reunioes": return <Reunioes />
      case "documentos": case "contrato": return <Documentos />
      case "financeiro": return <Financeiro />
      case "valores": return <ValoresJudiciais />
      case "calculos": return <Calculos />
      case "relatorios": return <Relatorios navigate={setRoute} />
      case "empresarial": return <Empresarial navigate={setRoute} />
      case "conhecimento": return <Conhecimento />
      case "audiencias": return <Audiencias navigate={setRoute} />
      case "diligencias": return <Diligencias />
      case "equipe": return <Equipe navigate={setRoute} />
      case "seguranca": return <Seguranca />
      case "integracoes": case "api": return <Integracoes />
      case "configuracoes": return <Configuracoes />
      case "plano": return <Plano navigate={setRoute} />
      case "growthfy": return <PainelGrowthfy />
      case "ia": return <PaginaIA navigate={setRoute} />
      case "importar": return <Importar navigate={setRoute} />
      case "ajuda": return <Ajuda />
      default: return <Inicio navigate={setRoute} />
    }
  })()
  return <AppShell route={base === "processo" ? "processos" : base === "cliente" ? "clientes" : route} navigate={setRoute}>{content}</AppShell>
}
