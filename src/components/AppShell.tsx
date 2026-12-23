import { useEffect, useRef, useState, type ReactNode } from "react"
import { Keyboard, Lock, Megaphone, Moon, Sun } from "lucide-react"
import { NOMES_NIVEL, usePlano } from "../lib/plano"
import { ShortcutsContent } from "../real/Apoio"
import { useTheme } from "../theme"
import { useIdentidade, useSessao } from "../lib/sessao"
import { sair } from "../lib/api"
import { Modal } from "./ui"
import { Bell, Bot, ChevronsLeft, ChevronsRight, Clock3, Command, Menu, Plus, Search, Sparkles } from "lucide-react"
import { db, mensagemErro, tempoRelativo, type Linha } from "../lib/dados"
import { Avisos, aviso } from "../real/Base"
import { navGroups, RECURSO_DA_ROTA } from "../navigation"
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
  const plano = usePlano()
  const { perfil } = useSessao()
  const encerrar = async () => { setOverlay("none"); await sair() }
  const notifs = useNotificacoes(perfil?.id)
  const naoLidas = notifs.lista.filter((n) => !n.lida).length
  const cronometro = useCronometro(perfil?.escritorio_id, perfil?.id)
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
          {group.items.map(([label, path, NavIcon]) => {
            const rec = RECURSO_DA_ROTA[String(path)]
            const alvo = rec ? plano.planoQueLibera(rec) : null
            const bloqueado = Boolean(rec && plano.carregado && !plano.tem(rec))
            const extraNoTeste = Boolean(rec && plano.carregado && plano.emTeste && !plano.contratado?.recursos.includes(rec))
            const dica = bloqueado ? `${String(label)}: faz parte do plano ${alvo ? NOMES_NIVEL[alvo.nivel] : "superior"}` : extraNoTeste ? `${String(label)}: recurso do plano ${alvo ? NOMES_NIVEL[alvo.nivel] : "superior"}, liberado no teste grátis` : String(label)
            return <button title={dica} key={String(path)} className={`${route === path ? "active" : ""} ${bloqueado ? "nav-off" : ""}`} onClick={() => navigate(String(path))}>
              <NavIcon size={19} /><span>{String(label)}</span>
              {bloqueado && <span className="nav-tag lock"><Lock size={12} /></span>}
              {!bloqueado && extraNoTeste && alvo && <span className="nav-tag">{NOMES_NIVEL[alvo.nivel]}</span>}
            </button>
          })}
        </div>)}
      </nav>
      <div className="sidebar-bottom">
        <button onClick={() => navigate("ajuda")}><Command size={19} /><span>Central de Ajuda</span></button>
        {!collapsed && <div className="plan-mini"><span>{eu.plano}</span><div><i /></div><small>{eu.diasTeste !== null ? `Teste grátis: ${eu.diasTeste} dia(s)` : "Assinatura ativa"}</small></div>}
      </div>
    </aside>

    <div className="main-area">
      <header className="topbar">
        <div className="mobile-menu"><Menu size={20} /></div>
        <button className="global-search" onClick={() => setOverlay("comandos")}><Search size={18} /><span>Buscar processos, clientes ou ações...</span><kbd>⌘ K</kbd></button>
        <div className="top-actions">
          <button className="timer" onClick={cronometro.alternar} title={cronometro.ligado ? "Parar e registrar as horas no Timesheet" : "Iniciar cronômetro de horas trabalhadas"} style={{ border: 0, cursor: "pointer" }}>{cronometro.ligado && <span className="pulse" />}<Clock3 size={17} /><span>{cronometro.texto}</span><small>{cronometro.ligado ? "Clique para parar" : "Cronômetro"}</small></button>
          <Button variant="primary" icon={<Plus size={18} />} onClick={() => setOverlay("novo")}>Novo</Button>
          <IconButton label="Novidades" onClick={() => setOverlay("novidades")}><Megaphone size={19} /></IconButton><IconButton label={theme === "escuro" ? "Tema claro" : "Tema escuro"} onClick={() => setTheme(theme === "escuro" ? "claro" : "escuro")}>{theme === "escuro" ? <Sun size={19} /> : <Moon size={19} />}</IconButton><IconButton label="Atalhos de teclado (?)" onClick={() => setOverlay("atalhos")}><Keyboard size={19} /></IconButton>
          <IconButton label="Notificações" onClick={() => setOverlay("notificacoes")} className={naoLidas ? "has-dot" : ""}><Bell size={20} /></IconButton>
          <button className="profile-button" onClick={() => setOverlay("perfil")}><Avatar initials={eu.iniciais} small /><span><strong>{eu.nome}</strong><small>{eu.perfil}</small></span></button>
        </div>
      </header>
      <main className="content">{children}</main>
    </div>

    <button className="ai-fab" onClick={() => setOverlay("ia")}><Sparkles size={20} /><span>DireitoGest IA</span></button>

    {overlay === "novo" && <Drawer title="Criar novo" onClose={() => setOverlay("none")}>
      <p className="drawer-intro">Comece uma nova atividade. A IA preencherá os dados disponíveis.</p>
      <div className="action-list">{[
        ["Processo", "novo-processo"], ["Cliente", "clientes"], ["Prazo", "agenda"], ["Tarefa", "tarefas"], ["Documento", "documentos"], ["Cobrança", "financeiro"],
      ].map(([label, path]) => <button key={label} onClick={() => go(path)}><Plus size={18} /><span><strong>{label}</strong><small>Criar {label.toLowerCase()} e vincular informações</small></span></button>)}</div>
    </Drawer>}

    {overlay === "notificacoes" && <Drawer title="Notificações" onClose={() => setOverlay("none")}>
      <div className="notification-filter"><Badge tone="gold">{naoLidas} nova(s)</Badge>{naoLidas > 0 && <Button variant="ghost" onClick={notifs.lerTodas}>Marcar todas como lidas</Button>}</div>
      {notifs.lista.length === 0 ? <p className="drawer-intro">Nenhuma notificação. Avisos de prazos, publicações e menções aparecem aqui.</p>
        : <div className="notification-list">{notifs.lista.map((n) => <button key={n.id} onClick={() => { notifs.ler(n.id); if (n.link) go(String(n.link).replace(/^\//, "")) }} style={{ opacity: n.lida ? 0.6 : 1 }}><span className="notif-icon warning"><Bell size={16} /></span><span><strong>{n.titulo}</strong><small>{n.corpo ? `${n.corpo} · ` : ""}{tempoRelativo(n.created_at)}</small></span></button>)}</div>}
    </Drawer>}

    {overlay === "ia" && <Drawer title="Assistente DireitoGest IA" onClose={() => setOverlay("none")} wide>
      <p className="drawer-intro">A inteligência artificial do DireitoGest está em ativação. Em breve ela vai resumir processos, sugerir prazos a partir das publicações e redigir peças com os seus modelos.</p>
      <Badge tone="gold">Em ativação</Badge>
    </Drawer>}

    {overlay === "comandos" && <BuscaGlobal fechar={() => setOverlay("none")} ir={go} />}
    {overlay === "perfil" && <Drawer title="Sua conta" onClose={() => setOverlay("none")}>
      <div className="profile-summary"><Avatar initials={eu.iniciais} /><div><strong>{eu.nome}</strong><span>{eu.oab}</span><small>{eu.escritorio}</small></div></div>
      <div className="action-list"><button onClick={() => go("configuracoes")}><span><strong>Preferências</strong><small>Aparência e notificações</small></span></button>{perfil?.is_platform_staff && <button onClick={() => go("growthfy")}><span><strong>Painel Growthfy</strong><small>Área interna: assinaturas, MRR e saúde dos clientes</small></span></button>}<button onClick={encerrar}><span><strong>Sair com segurança</strong><small>Encerrar esta sessão</small></span></button></div>
    </Drawer>}
    {overlay === "novidades" && <Drawer title="Novidades do DireitoGest" onClose={() => setOverlay("none")}><div className="x-changelog">{[
      ["Dezembro de 2026", "Lançamento do DireitoGest", "Processos, prazos com cálculo automático de dias úteis e recesso, agenda, tarefas, clientes, funil de captação, documentos, financeiro e relatórios."],
      ["Em breve", "Captura automática pela OAB", "Publicações e andamentos dos tribunais entrando sozinhos."],
      ["Em breve", "DireitoGest IA", "Resumo de processos, sugestão de prazos e redação de peças."],
      ["Em breve", "WhatsApp e portal do cliente", "Atendimento e acompanhamento do caso pelo cliente."],
    ].map(([d, t, x]) => <div key={t}><Badge tone="gold">{d}</Badge><strong>{t}</strong><p>{x}</p></div>)}</div></Drawer>}
    {overlay === "atalhos" && <Modal title="Atalhos de teclado" onClose={() => setOverlay("none")}><ShortcutsContent /></Modal>}
    {toast && <Toast message={toast} />}
    <Avisos />
  </div>
}

function ScaleIcon() { return <span className="command-symbol">§</span> }

function useNotificacoes(usuarioId?: string) {
  const [lista, setLista] = useState<Linha[]>([])
  const carregar = async () => {
    if (!usuarioId) return
    const { data } = await db.from("notificacoes").select("*").order("created_at", { ascending: false }).limit(40)
    setLista((data as Linha[] | null) ?? [])
  }
  useEffect(() => {
    carregar()
    if (!usuarioId) return
    const canal = db.channel(`notificacoes-${usuarioId}`).on("postgres_changes", { event: "INSERT", schema: "public", table: "notificacoes" }, () => carregar()).subscribe()
    return () => { db.removeChannel(canal) }
  }, [usuarioId]) // eslint-disable-line react-hooks/exhaustive-deps
  return {
    lista,
    ler: async (id: string) => { await db.from("notificacoes").update({ lida: true }).eq("id", id); carregar() },
    lerTodas: async () => { const ids = lista.filter((n) => !n.lida).map((n) => n.id); if (ids.length) await db.from("notificacoes").update({ lida: true }).in("id", ids); carregar() },
  }
}

const CHAVE_CRONO = "voratissa-cronometro"
function useCronometro(escritorioId?: string | null, usuarioId?: string) {
  const [inicio, setInicio] = useState<number | null>(() => { try { const v = localStorage.getItem(CHAVE_CRONO); return v ? Number(v) : null } catch { return null } })
  const [, tique] = useState(0)
  useEffect(() => { if (!inicio) return; const t = window.setInterval(() => tique((x) => x + 1), 1000); return () => window.clearInterval(t) }, [inicio])
  const seg = inicio ? Math.floor((Date.now() - inicio) / 1000) : 0
  const texto = [Math.floor(seg / 3600), Math.floor((seg % 3600) / 60), seg % 60].map((n) => String(n).padStart(2, "0")).join(":")
  return {
    ligado: Boolean(inicio),
    texto,
    alternar: async () => {
      if (!inicio) { const agora = Date.now(); setInicio(agora); try { localStorage.setItem(CHAVE_CRONO, String(agora)) } catch { /* sem armazenamento */ } return }
      const fim = new Date()
      setInicio(null); try { localStorage.removeItem(CHAVE_CRONO) } catch { /* sem armazenamento */ }
      if (!escritorioId) return
      const { error } = await db.from("timesheet").insert({ escritorio_id: escritorioId, usuario_id: usuarioId, descricao: "Tempo registrado pelo cronômetro", inicio: new Date(inicio).toISOString(), fim: fim.toISOString(), faturavel: true })
      aviso(error ? mensagemErro(error) : "Horas registradas no Timesheet (Financeiro)")
    },
  }
}

function BuscaGlobal({ fechar, ir }: { fechar: () => void; ir: (r: string) => void }) {
  const [termo, setTermo] = useState("")
  const [res, setRes] = useState<Linha[]>([])
  const seq = useRef(0)
  useEffect(() => {
    const t = termo.trim()
    if (t.length < 2) { setRes([]); return }
    const n = ++seq.current
    const h = window.setTimeout(async () => {
      const { data } = await db.rpc("busca_global", { p_termo: t, p_limite: 12 })
      if (n === seq.current) setRes((data as Linha[] | null) ?? [])
    }, 250)
    return () => window.clearTimeout(h)
  }, [termo])
  const rota = (r: Linha) => r.tipo === "processo" ? `processo/${r.id}` : r.tipo === "cliente" ? `cliente/${r.id}` : r.tipo === "documento" ? "documentos" : r.tipo === "tarefa" ? "tarefas" : "inicio"
  return <div className="command-overlay" onMouseDown={fechar}><div className="command" onMouseDown={(e) => e.stopPropagation()}>
    <div className="command-input"><Search size={20} /><input autoFocus value={termo} onChange={(e) => setTermo(e.target.value)} placeholder="Busque processo, cliente, documento ou tarefa..." /><kbd>ESC</kbd></div>
    {res.length > 0 && <div className="command-section"><span>Resultados</span>{res.map((r) => <button key={`${r.tipo}-${r.id}`} onClick={() => ir(rota(r))}><ScaleIcon /><span><strong>{r.titulo}</strong><small>{r.tipo}{r.subtitulo ? ` · ${r.subtitulo}` : ""}</small></span></button>)}</div>}
    {termo.trim().length >= 2 && res.length === 0 && <div className="command-section"><span>Nada encontrado para “{termo}”</span></div>}
    <div className="command-section"><span>Ações rápidas</span><button onClick={() => ir("novo-processo")}><Plus size={18} />Cadastrar novo processo</button><button onClick={() => ir("clientes")}><Plus size={18} />Cadastrar cliente</button><button onClick={() => ir("calculos")}><Command size={18} />Calcular prazo</button></div>
  </div></div>
}
