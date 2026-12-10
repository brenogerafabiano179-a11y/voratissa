import { useEffect, useState, type ReactNode } from "react"
import { Keyboard, Megaphone, Moon, Sun } from "lucide-react"
import { AiConversation, ChangelogContent, ShortcutsContent } from "../pages/Extensions"
import { useTheme } from "../theme"
import { useIdentidade, useSessao } from "../lib/sessao"
import { sair } from "../lib/api"
import { Modal } from "./ui"
import { Bell, Bot, ChevronsLeft, ChevronsRight, Clock3, Command, Menu, Plus, Search, Sparkles } from "lucide-react"
import { office, processes } from "../data"
import { navGroups } from "../navigation"
import { Avatar, Badge, Button, Drawer, IconButton, Input, Toast } from "./ui"
import { Logo } from "./Logo"

export type OverlayName = "none" | "novo" | "notificacoes" | "ia" | "comandos" | "perfil" | "novidades" | "atalhos"

export function AppShell({ route, navigate, children }: { route: string; navigate: (route: string) => void; children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false)
  const [overlay, setOverlay] = useState<OverlayName>("none")
  const [toast, setToast] = useState("")
  const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2500) }
  const go = (to: string) => { navigate(to); setOverlay("none") }
  const eu = useIdentidade()
  const { demo, sairDemo, perfil } = useSessao()
  const encerrar = async () => { setOverlay("none"); if (demo) sairDemo(); else await sair() }
  const [theme, setTheme] = useTheme()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOverlay("comandos"); return }
      if (e.key === "Escape") { setOverlay("none"); return }
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === "?") setOverlay("atalhos")
      else if (e.key.toLowerCase() === "n") setOverlay("novo")
      else if (e.key.toLowerCase() === "i") setOverlay("ia")
      else if (e.key.toLowerCase() === "t") setTheme(document.documentElement.dataset.vtheme === "escuro" ? "claro" : "escuro")
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [setTheme])

  return <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
    <aside className="sidebar">
      <div className="sidebar-logo"><Logo compact={collapsed} /><IconButton label={collapsed ? "Expandir menu" : "Recolher menu"} onClick={() => setCollapsed(!collapsed)}>{collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}</IconButton></div>
      <nav>
        {navGroups.map((group) => <div className="nav-group" key={group.label}>
          {!collapsed && <span className="nav-label">{group.label}</span>}
          {group.items.map(([label, path, NavIcon]) => <button title={String(label)} key={String(path)} className={route === path ? "active" : ""} onClick={() => navigate(String(path))}><NavIcon size={19} /><span>{label}</span></button>)}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        <button onClick={() => navigate("ajuda")}><Command size={19} /><span>Central de Ajuda</span></button>
        {!collapsed && <div className="plan-mini"><span>{eu.plano}</span><div><i /></div><small>{eu.diasTeste !== null ? `Teste grátis: ${eu.diasTeste} dia(s)` : demo ? "Modo demonstração" : "Assinatura ativa"}</small></div>}
      </div>
    </aside>

    <div className="main-area">
      <header className="topbar">
        <div className="mobile-menu"><Menu size={20} /></div>
        <button className="global-search" onClick={() => setOverlay("comandos")}><Search size={18} /><span>Buscar processos, clientes ou ações...</span><kbd>⌘ K</kbd></button>
        <div className="top-actions">
          <div className="timer"><span className="pulse" /><Clock3 size={17} /><span>00:42:18</span><small>João × Banco Litorâneo</small></div>
          <Button variant="primary" icon={<Plus size={18} />} onClick={() => setOverlay("novo")}>Novo</Button>
          <IconButton label="Novidades" onClick={() => setOverlay("novidades")} className="has-dot"><Megaphone size={19} /></IconButton><IconButton label={theme === "escuro" ? "Tema claro" : "Tema escuro"} onClick={() => setTheme(theme === "escuro" ? "claro" : "escuro")}>{theme === "escuro" ? <Sun size={19} /> : <Moon size={19} />}</IconButton><IconButton label="Atalhos de teclado (?)" onClick={() => setOverlay("atalhos")}><Keyboard size={19} /></IconButton>
          <IconButton label="Notificações" onClick={() => setOverlay("notificacoes")} className="has-dot"><Bell size={20} /></IconButton>
          <button className="profile-button" onClick={() => setOverlay("perfil")}><Avatar initials={eu.iniciais} small /><span><strong>{eu.nome}</strong><small>{eu.perfil}</small></span></button>
        </div>
      </header>
      <main className="content">{children}</main>
    </div>

    <button className="ai-fab" onClick={() => setOverlay("ia")}><Sparkles size={20} /><span>Voratissa IA</span></button>

    {overlay === "novo" && <Drawer title="Criar novo" onClose={() => setOverlay("none")}>
      <p className="drawer-intro">Comece uma nova atividade. A IA preencherá os dados disponíveis.</p>
      <div className="action-list">{[
        ["Processo", "novo-processo"], ["Cliente", "clientes"], ["Prazo", "agenda"], ["Tarefa", "tarefas"], ["Documento", "documentos"], ["Cobrança", "financeiro"],
      ].map(([label, path]) => <button key={label} onClick={() => go(path)}><Plus size={18} /><span><strong>{label}</strong><small>Criar {label.toLowerCase()} e vincular informações</small></span></button>)}</div>
    </Drawer>}

    {overlay === "notificacoes" && <Drawer title="Notificações" onClose={() => setOverlay("none")}>
      <div className="notification-filter"><Badge tone="gold">3 novas</Badge><Button variant="ghost" onClick={() => notify("Notificações marcadas como lidas")}>Marcar todas como lidas</Button></div>
      <div className="notification-list">
        <button onClick={() => go("publicacoes")}><span className="notif-icon danger"><LandmarkIcon /></span><span><strong>Nova publicação urgente</strong><small>Processo 0018452-09.2024 · há 8 min</small></span></button>
        <button onClick={() => go("agenda")}><span className="notif-icon warning"><Clock3 size={18} /></span><span><strong>Prazo vence em 3 dias</strong><small>Manifestação sobre laudo pericial · há 1h</small></span></button>
        <button onClick={() => go("financeiro")}><span className="notif-icon success"><BankIcon /></span><span><strong>Pagamento confirmado</strong><small>Metalúrgica Capixaba · R$ 4.800,00</small></span></button>
      </div>
    </Drawer>}

    {overlay === "ia" && <Drawer title="Assistente Voratissa IA" onClose={() => setOverlay("none")} wide>
      <div className="ia-tabs"><button className="active">IA Executora</button><button>IA de Suporte</button></div>
      <AiConversation />
      <div className="prompt-chips"><button onClick={() => go("ia")}>Resumir processo principal</button><button onClick={() => notify("Minuta iniciada pela IA")}>Redigir contestação</button><button onClick={() => notify("Agenda analisada")}>Organizar minha semana</button></div>
      <div className="ai-input"><Input placeholder="Diga o que você precisa..." /><IconButton label="Enviar"><Sparkles size={18} /></IconButton></div>
    </Drawer>}

    {overlay === "comandos" && <div className="command-overlay" onMouseDown={() => setOverlay("none")}><div className="command" onMouseDown={(e) => e.stopPropagation()}>
      <div className="command-input"><Search size={20} /><input autoFocus placeholder="Digite um comando ou busque no Voratissa..." /><kbd>ESC</kbd></div>
      <div className="command-section"><span>Sugestões</span>{processes.slice(0, 3).map((p) => <button key={p.number} onClick={() => go(p.number === processes[0].number ? "processo" : "processos")}><ScaleIcon /><span><strong>{p.number}</strong><small>{p.client} × {p.other}</small></span></button>)}</div>
      <div className="command-section"><span>Ações rápidas</span><button onClick={() => go("novo-processo")}><Plus size={18} />Cadastrar novo processo</button><button onClick={() => go("calculos")}><Command size={18} />Calcular atualização monetária</button></div>
    </div></div>}

    {overlay === "perfil" && <Drawer title="Sua conta" onClose={() => setOverlay("none")}>
      <div className="profile-summary"><Avatar initials={eu.iniciais} /><div><strong>{eu.nome}</strong><span>{eu.oab}</span><small>{eu.escritorio}</small></div></div>
      <div className="action-list"><button onClick={() => go("configuracoes")}><span><strong>Preferências</strong><small>Aparência e notificações</small></span></button>{(demo || perfil?.is_platform_staff) && <button onClick={() => go("growthfy")}><span><strong>Painel Growthfy</strong><small>Área interna: assinaturas, MRR e saúde dos clientes</small></span></button>}<button onClick={encerrar}><span><strong>{demo ? "Sair da demonstração" : "Sair com segurança"}</strong><small>{demo ? "Voltar para o login" : "Encerrar esta sessão"}</small></span></button></div>
    </Drawer>}
    {overlay === "novidades" && <Drawer title="Novidades do Voratissa" onClose={() => setOverlay("none")}><ChangelogContent /></Drawer>}
    {overlay === "atalhos" && <Modal title="Atalhos de teclado" onClose={() => setOverlay("none")}><ShortcutsContent /></Modal>}
    {toast && <Toast message={toast} />}
  </div>
}

function LandmarkIcon() { return <span>§</span> }
function BankIcon() { return <span>R$</span> }
function ScaleIcon() { return <span className="command-symbol">§</span> }
