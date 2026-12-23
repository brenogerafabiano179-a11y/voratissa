import { lazy, Suspense, useEffect, useState } from "react"
import { AppShell } from "./components/AppShell"
import { ErroTela } from "./components/ErroTela"
import { Jurimetria } from "./real/Jurimetria"
import { AuthPage, OnboardingPage } from "./pages/AuthPages"
import { CarregandoPage, DefinirSenhaPage, SemAcessoPage } from "./pages/AuthScreens"
import { useSessao } from "./lib/sessao"
import { Ajuda } from "./real/Apoio"
import { Importar } from "./real/Importar"

const Landing = lazy(() => import("./landing/Landing"))
const PaginaLegal = lazy(() => import("./legal/PaginaLegal"))
const PaginaAssinar = lazy(() => import("./assinar/PaginaAssinar"))
const PaginaPortal = lazy(() => import("./portal/PaginaPortal"))

function useCaminho() {
  const [caminho, setCaminho] = useState(window.location.pathname)
  useEffect(() => {
    const mudou = () => setCaminho(window.location.pathname)
    window.addEventListener("popstate", mudou)
    return () => window.removeEventListener("popstate", mudou)
  }, [])
  const ir = (c: string, substituir = false) => {
    if (substituir) window.history.replaceState(null, "", c); else window.history.pushState(null, "", c)
    setCaminho(c.split("?")[0])
  }
  return { caminho, ir }
}
import { Agenda, FichaProcesso, Inicio, Processos, Publicacoes, Tarefas } from "./real/Trabalho"
import { Atendimento, Clientes, FichaCliente, Portal, Reunioes } from "./real/Relacionamento"
import { Audiencias, Calculos, Conhecimento, Diligencias, Documentos, Empresarial, Financeiro, Relatorios, ValoresJudiciais } from "./real/Escritorio"
import { Configuracoes, Equipe, Integracoes, PaginaIA, PainelGrowthfy, Plano, Seguranca } from "./real/Admin"

export default function App() {
  const [route, setRoute] = useState("inicio")
  const { carregando, sessao, perfil, definirSenha } = useSessao()
  const { caminho, ir } = useCaminho()
  useEffect(() => { window.scrollTo(0, 0); document.querySelector(".content")?.scrollTo(0, 0) }, [route])
  const publica = caminho === "/" || caminho === ""
  const telaAuth = ["/entrar", "/cadastro", "/recuperar-senha"].includes(caminho)
  useEffect(() => { if (sessao && !definirSenha && telaAuth) ir("/app", true) }, [sessao, definirSenha, telaAuth]) // eslint-disable-line react-hooks/exhaustive-deps

  // Site público: a landing page abre na hora, sem esperar a sessão.
  if (caminho.startsWith("/portal/")) return <Suspense fallback={<div style={{ minHeight: "100vh", background: "#FAF7F0" }} />}><PaginaPortal token={caminho.slice("/portal/".length)} /></Suspense>
  if (caminho.startsWith("/assinar/")) return <Suspense fallback={<div style={{ minHeight: "100vh", background: "#FAF7F0" }} />}><PaginaAssinar token={caminho.slice("/assinar/".length)} /></Suspense>
  if (caminho === "/termos" || caminho === "/privacidade") return <Suspense fallback={<div style={{ minHeight: "100vh", background: "#FAF7F0" }} />}><PaginaLegal caminho={caminho} /></Suspense>
  if (publica && !definirSenha) return <Suspense fallback={<div style={{ minHeight: "100vh", background: "#0F1B33" }} />}><Landing logado={Boolean(sessao)} /></Suspense>
  if (carregando) return <CarregandoPage />
  if (definirSenha) return <DefinirSenhaPage />
  if (!sessao) {
    const params = new URLSearchParams(window.location.search)
    const porte = { "3": "pequeno", "10": "medio", "30": "grande" }[params.get("usuarios") ?? ""] ?? { start: "pequeno", escritorio: "medio", elite: "grande" }[params.get("plano") ?? ""]
    return <AuthPage key={caminho} onCadastrado={() => setRoute("onboarding")} modoInicial={caminho === "/cadastro" ? "cadastro" : caminho === "/recuperar-senha" ? "recuperar" : "entrar"} porteInicial={porte} nivelInicial={params.get("plano") ?? undefined} />
  }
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
      case "jurimetria": return <Jurimetria navigate={setRoute} />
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
      case "ajuda": return <Ajuda navigate={setRoute} />
      default: return <Inicio navigate={setRoute} />
    }
  })()
  return <AppShell route={base === "processo" ? "processos" : base === "cliente" ? "clientes" : route} navigate={setRoute}><ErroTela chave={route}>{content}</ErroTela></AppShell>
}
