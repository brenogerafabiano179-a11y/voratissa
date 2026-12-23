import { useEffect, useMemo, useRef, useState } from "react"
import {
  AlarmClock, ArrowRight, BadgeCheck, BarChart3, Bot, Briefcase, CalendarCheck, CalendarDays, Check, CircleDollarSign, Clock3, Cloud,
  Database, FileSignature, FileSpreadsheet, FileText, FolderKanban, KeyRound, LayoutDashboard, Lock, MessageCircle, Minus, Newspaper,
  Plus, Puzzle, Scale, ShieldCheck, Sparkles, Upload, UserCog, Users, Wallet, X,
} from "lucide-react"
import { MarcaLogo } from "../components/Logo"
import { CalendarioMock, DocumentoMock, FinanceiroMock, FunilMock, Janela, MiniTela, PainelMock, ProcessoMock, RelatoriosMock, TarefasMock } from "./Mockups"
import { fmt, fmtSemana, simularPrazo } from "./prazo"
import { PalavraGiratoria } from "./Venda"

export const LINKS = {
  entrar: "/entrar",
  cadastro: "/cadastro",
  plano: (p: "start" | "escritorio" | "elite", usuarios: number) => `/cadastro?plano=${p}&usuarios=${usuarios}`,
}

/** Bloco que aparece suavemente ao entrar na tela. */
export function Rv({ children, d = 0, className = "", as: Tag = "div" }: { children: React.ReactNode; d?: number; className?: string; as?: "div" | "li" | "section" }) {
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("in"); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect() } }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  const T = Tag as "div"
  return <T ref={ref as React.RefObject<HTMLDivElement>} className={`lp-rv ${className}`} style={{ "--d": `${d}ms` } as React.CSSProperties}>{children}</T>
}

function Cabeca({ olho, titulo, texto, centro = false }: { olho: string; titulo: React.ReactNode; texto?: React.ReactNode; centro?: boolean }) {
  return <Rv className={`lp-head ${centro ? "center" : ""}`}>
    <span className="lp-eyebrow">{olho}</span>
    <h2 className="lp-h2">{titulo}</h2>
    {texto && <p className="lp-lead">{texto}</p>}
  </Rv>
}

/* ------------------------------------------------------------------ */

const NAV = [["Por que", "#por-que"], ["Recursos", "#recursos"], ["Prazos", "#prazos"], ["Calculadora", "#calculadora"], ["Planos", "#planos"], ["Dúvidas", "#faq"]]

export function Header({ logado }: { logado: boolean }) {
  const [solido, setSolido] = useState(false)
  const [aberto, setAberto] = useState(false)
  useEffect(() => {
    const f = () => setSolido(window.scrollY > 24)
    f(); window.addEventListener("scroll", f, { passive: true })
    return () => window.removeEventListener("scroll", f)
  }, [])
  useEffect(() => {
    if (!aberto) return
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAberto(false)
    window.addEventListener("keydown", esc)
    return () => window.removeEventListener("keydown", esc)
  }, [aberto])
  return <header className={`lp-header ${solido || aberto ? "solid" : ""}`}>
    <div className="lp-wrap lp-header-in">
      <a href="/" className="lp-logo" aria-label="DireitoGest, página inicial"><MarcaLogo size={30} /><strong>Direito<span className="lp-gold">Gest</span></strong></a>
      <nav className="lp-nav" aria-label="Seções da página">{NAV.map(([t, h]) => <a key={h} href={h}>{t}</a>)}</nav>
      <div className="lp-head-ctas">
        {logado
          ? <><a className="lp-entrar" href="/app">Ir para o sistema</a><a className="lp-btn lp-btn-gold lp-btn-sm" href={LINKS.cadastro}>Começar grátis</a></>
          : <><a className="lp-entrar" href={LINKS.entrar}>Entrar</a><a className="lp-btn lp-btn-gold lp-btn-sm" href={LINKS.cadastro}>Começar grátis</a></>}
        <button className="lp-burger" aria-label={aberto ? "Fechar menu" : "Abrir menu"} aria-expanded={aberto} aria-controls="lp-menu" onClick={() => setAberto(!aberto)}>
          {aberto ? <X size={20} /> : <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>}
        </button>
      </div>
    </div>
    <div id="lp-menu" className={`lp-mobile ${aberto ? "open" : ""}`} onClick={() => setAberto(false)}>
      {NAV.map(([t, h]) => <a key={h} href={h} tabIndex={aberto ? 0 : -1}>{t}</a>)}
      {logado
        ? <><a className="lp-btn lp-btn-gold" href={LINKS.cadastro} tabIndex={aberto ? 0 : -1}>Começar teste grátis</a><a className="lp-btn lp-btn-line" href="/app" tabIndex={aberto ? 0 : -1}>Ir para o sistema</a></>
        : <><a className="lp-btn lp-btn-gold" href={LINKS.cadastro} tabIndex={aberto ? 0 : -1}>Começar teste grátis</a><a className="lp-btn lp-btn-line" href={LINKS.entrar} tabIndex={aberto ? 0 : -1}>Entrar</a></>}
    </div>
  </header>
}

/* ------------------------------------------------------------------ */

export function Hero({ logado }: { logado: boolean }) {
  return <section className="lp-hero" aria-labelledby="lp-hero-t">
    <div className="lp-wrap lp-hero-grid">
      <div className="lp-stagger">
        <span className="lp-eyebrow">Software de gestão jurídica</span>
        <h1 id="lp-hero-t">Nunca mais perca um <PalavraGiratoria palavras={["prazo", "honorário", "documento", "cliente"]} /></h1>
        <p className="lp-hero-sub">Processos, prazos em dias úteis, documentos prontos em segundos, assinatura eletrônica, portal do cliente e financeiro em uma única plataforma, feita para advogados e escritórios.</p>
        <p className="lp-hero-sub2">Menos planilha, menos susto, mais tempo para advogar. A partir de R$ 97 por mês para até 3 pessoas.</p>
        <div className="lp-hero-ctas">
          <a className="lp-btn lp-btn-gold" href={LINKS.cadastro}>Começar teste grátis de 7 dias <ArrowRight size={18} /></a>
          {logado
            ? <a className="lp-btn lp-btn-line" href="/app">Ir para o sistema</a>
            : <a className="lp-btn lp-btn-line" href="#recursos">Conhecer os recursos</a>}
        </div>
        <div className="lp-hero-note">
          <span><Check size={15} />Sem cartão de crédito</span><span><Check size={15} />Sem taxa de ativação</span><span><Check size={15} />Sem fidelidade</span>
        </div>
      </div>
      <div className="lp-hero-mock">
        <span className="lp-demo-tag">Demonstração com dados ilustrativos</span>
        <Janela><PainelMock /></Janela>
        <div className="lp-float f1" aria-hidden="true"><span className="ic"><AlarmClock size={16} /></span><div><b>Prazo calculado</b><small>15 dias úteis, recesso considerado</small></div></div>
        <div className="lp-float f2" aria-hidden="true"><span className="ic"><FileSignature size={16} /></span><div><b>Procuração gerada</b><small>preenchida com os dados do cliente</small></div></div>
      </div>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

const DORES = [
  ["Prazos espalhados", "Agenda no papel, alertas no celular e intimações no e-mail. Quando o prazo está em vários lugares, ele não está em lugar nenhum."],
  ["Informação que se perde", "O andamento está na cabeça de um, o documento no computador de outro e a conversa com o cliente no WhatsApp de um terceiro."],
  ["Financeiro no escuro", "Honorários a receber, parcelas atrasadas e despesas do processo em planilhas que ninguém atualiza no mesmo dia."],
  ["Tempo em tarefa repetida", "Montar procuração, contrato e declaração do zero, copiando nome, CPF e endereço do cliente a cada novo caso."],
]

export function Dores() {
  return <section className="lp-sec" aria-labelledby="lp-dores">
    <div className="lp-wrap">
      <Cabeca olho="A rotina que cansa" titulo={<span id="lp-dores">Advogar já é difícil. Administrar o escritório não precisa ser.</span>} texto="Muitos escritórios crescem com ferramentas improvisadas. Funciona por um tempo, até o dia em que um detalhe escapa." />
      <div className="lp-pains">{DORES.map(([t, p], i) => <Rv key={t} d={i * 80} className="lp-pain"><span className="num">0{i + 1}</span><h3>{t}</h3><p>{p}</p></Rv>)}</div>
      <Rv><p className="lp-close">O problema raramente é falta de esforço. <span>É falta de um lugar só.</span></p></Rv>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

const MODULOS_A = [
  [Scale, "Processos", "Ficha completa com partes, andamentos, comentários e documentos."],
  [CalendarCheck, "Prazos e agenda", "Contagem em dias úteis, prazo interno e audiências."],
  [Users, "Clientes e funil", "Cadastro, histórico e acompanhamento de novos contatos."],
  [FileText, "Documentos", "Modelos com variáveis que preenchem a peça sozinhos."],
] as const
const MODULOS_B = [
  [CircleDollarSign, "Financeiro", "Honorários, parcelas, despesas e valores judiciais."],
  [FolderKanban, "Tarefas", "Quadro da equipe com responsáveis e prioridades."],
  [BarChart3, "Relatórios", "Indicadores do escritório para decidir com dados."],
  [UserCog, "Equipe e permissões", "Cada pessoa vê o que precisa, com registro de ações."],
] as const

export function Plataforma() {
  return <section className="lp-sec lp-dark" id="plataforma" aria-labelledby="lp-plat">
    <div className="lp-wrap">
      <Cabeca centro olho="A solução" titulo={<span id="lp-plat">Tudo o que o escritório precisa, <span className="lp-gold lp-serif-i">conectado.</span></span>} texto="O cliente leva ao processo, o processo leva ao prazo, o prazo vira tarefa, a tarefa gera documento e o honorário cai no financeiro. Sem digitar a mesma informação duas vezes." />
      <div className="lp-orbit">
        <div className="lp-orbit-col">{MODULOS_A.map(([I, t, p], i) => <Rv key={t} d={i * 70} className="lp-mod"><span className="ic"><I size={19} /></span><div><h3>{t}</h3><p>{p}</p></div></Rv>)}</div>
        <div className="lp-core" aria-hidden="true"><div className="lp-core-in"><MarcaLogo size={42} /><strong>DireitoGest</strong><small>um só lugar</small></div></div>
        <div className="lp-orbit-col">{MODULOS_B.map(([I, t, p], i) => <Rv key={t} d={i * 70 + 120} className="lp-mod"><span className="ic"><I size={19} /></span><div><h3>{t}</h3><p>{p}</p></div></Rv>)}</div>
      </div>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

const AREAS = [
  {
    tag: "Processos", titulo: "Cada processo com a história inteira à mão.",
    texto: "Número CNJ, partes, fase, valor da causa, andamentos e comentários da equipe em uma ficha só. Você abre o processo e sabe exatamente onde ele está.",
    itens: ["Busca por número, cliente ou parte", "Linha do tempo de andamentos", "Comentários internos da equipe", "Processos sigilosos com acesso restrito", "Documentos vinculados ao caso", "Importação por planilha"],
    tela: <ProcessoMock />,
  },
  {
    tag: "Prazos", titulo: "Prazos contados em dias úteis, com folga para revisar.",
    texto: "Informe a data da intimação e a quantidade de dias. O sistema desconta fins de semana, feriados e o recesso forense e sugere um prazo interno antes do vencimento.",
    itens: ["Contagem em dias úteis", "Recesso de 20/12 a 20/01", "Prazo interno de segurança", "Feriados nacionais e forenses", "Responsável por prazo", "Calendário unificado com audiências"],
    tela: <CalendarioMock />,
  },
  {
    tag: "Clientes e funil", titulo: "Do primeiro contato ao contrato assinado.",
    texto: "Organize quem chegou, quem está em atendimento e quem virou cliente. Na ficha do cliente ficam os processos, documentos, cobranças e o histórico de conversas.",
    itens: ["Funil de novos clientes", "Pessoa física e jurídica", "Portal para o cliente acompanhar o caso", "Origem do contato", "Ficha com processos e cobranças", "Importação da sua base atual"],
    tela: <FunilMock />,
  },
  {
    tag: "Documentos", titulo: "A procuração pronta em segundos, não em minutos.",
    texto: "Crie modelos com variáveis como {{cliente.nome}} e {{processo.numero}}. Escolha o cliente e o processo, e o documento sai preenchido, pronto para revisar, imprimir ou baixar em Word.",
    itens: ["Modelos com variáveis", "Procuração, contrato e declaração prontos", "Assinatura eletrônica pelo celular", "Impressão e PDF", "Download em Word", "Arquivo do escritório organizado por caso"],
    tela: <DocumentoMock />,
  },
  {
    tag: "Financeiro", titulo: "Honorários, parcelas e despesas sob controle.",
    texto: "Lance contratos de honorários, acompanhe o que está a receber e o que atrasou, registre despesas do processo e calcule o valor líquido do cliente em RPVs e alvarás.",
    itens: ["Contas a receber e a pagar", "Parcelamento de honorários", "Despesas por processo", "Valores judiciais e honorários de êxito", "Fluxo de caixa", "Lembretes de cobrança"],
    tela: <FinanceiroMock />,
  },
  {
    tag: "Agenda e produtividade", titulo: "A equipe sabe o que fazer hoje.",
    texto: "Tarefas com responsável, prioridade e prazo em um quadro visual. Registro de horas por processo para saber quanto tempo cada caso realmente consome.",
    itens: ["Quadro de tarefas", "Prioridades e responsáveis", "Registro de horas (timesheet)", "Audiências e compromissos", "Lembretes de prazo e tarefa", "Visão do dia no painel inicial"],
    tela: <TarefasMock />,
  },
  {
    tag: "Relatórios", titulo: "Decisões com números, não com impressão.",
    texto: "Veja processos por área e fase, produtividade da equipe, receita por período e o banco de teses e jurisprudências que o escritório já construiu.",
    itens: ["Processos por área e fase", "Receita por período", "Produtividade por pessoa", "Banco de teses", "Jurisprudências salvas", "Exportação dos dados"],
    tela: <RelatoriosMock />,
  },
]

export function Recursos() {
  return <section className="lp-sec lp-white" id="recursos" aria-labelledby="lp-rec">
    <div className="lp-wrap">
      <Cabeca olho="Recursos por área" titulo={<span id="lp-rec">Feito para cada parte do trabalho jurídico.</span>} texto="Conheça o que já está disponível hoje. As telas abaixo usam dados ilustrativos." />
      <div className="lp-areas">
        {AREAS.map((a, i) => <div key={a.tag} className={`lp-area ${i % 2 ? "rev" : ""}`}>
          <Rv>
            <span className="lp-area-tag">{a.tag}</span>
            <h3>{a.titulo}</h3>
            <p>{a.texto}</p>
            <ul className="lp-checks">{a.itens.map((t) => <li key={t}><Check size={16} />{t}</li>)}</ul>
          </Rv>
          <Rv d={120}><div className="lp-stage">{a.tela}</div></Rv>
        </div>)}
      </div>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

export function Prazos() {
  const [dias, setDias] = useState(15)
  const inicio = useMemo(() => new Date(2026, 11, 9), [])
  const r = useMemo(() => simularPrazo(inicio, dias), [inicio, dias])
  const cls: Record<string, string> = { util: "u", fds: "", feriado: "h", recesso: "r", inicio: "i", interno: "i", final: "f" }
  return <section className="lp-sec" id="prazos" aria-labelledby="lp-prz">
    <div className="lp-wrap">
      <Cabeca olho="Prazos processuais" titulo={<span id="lp-prz">Veja como o DireitoGest conta um prazo.</span>} texto="Uma simulação ilustrativa: intimação em 09/12/2026, contagem em dias úteis, com o recesso forense e os feriados descontados." />
      <div className="lp-deadline">
        <Rv className="lp-dl-ctrl">
          <div>
            <label htmlFor="lp-dias">Quantidade de dias úteis do prazo</label>
            <div className="lp-dl-days"><strong aria-live="polite">{dias}</strong><span>dias úteis</span></div>
            <input id="lp-dias" className="lp-range" type="range" min={1} max={30} value={dias} onChange={(e) => setDias(Number(e.target.value))} />
            <div className="lp-steps" role="group" aria-label="Prazos comuns">
              {[5, 10, 15, 30].map((n) => <button key={n} className={dias === n ? "on" : ""} aria-pressed={dias === n} onClick={() => setDias(n)}>{n} dias</button>)}
            </div>
          </div>
          <ul className="lp-rules">
            <li><Check size={16} />Começa a contar no primeiro dia útil após a intimação</li>
            <li><Check size={16} />Sábados e domingos não contam</li>
            <li><Check size={16} />Recesso forense de 20/12 a 20/01 suspende a contagem</li>
            <li><Check size={16} />Feriados nacionais e forenses são descontados</li>
          </ul>
        </Rv>
        <Rv d={120} className="lp-dl-out">
          <div className="lp-dl-res" aria-live="polite">
            <div><small>Intimação</small><strong>09/12/2026</strong></div>
            <div><small>Prazo interno sugerido</small><strong>{fmt(r.interno)}</strong></div>
            <div className="fim"><small>Vencimento</small><strong>{fmt(r.final)}</strong></div>
          </div>
          <p style={{ fontSize: 14, color: "#667085" }}>O prazo vence numa <b style={{ color: "#0F1B33" }}>{fmtSemana(r.final)}</b>. No caminho, {r.pulados} dias não contaram.</p>
          <div className="lp-dl-cal" aria-hidden="true">
            {r.dias.map((d, i) => <span key={i} className={cls[d.tipo]} title={`${fmt(d.data)}${d.motivo ? " · " + d.motivo : ""}${d.contagem ? " · dia " + d.contagem : ""}`}>{d.data.getDate()}</span>)}
          </div>
          <div className="lp-legend">
            <span><i style={{ background: "#E9EDF4" }} />Dia útil</span>
            <span><i style={{ background: "#F3F1EC" }} />Fim de semana</span>
            <span><i style={{ background: "repeating-linear-gradient(-45deg,#F3F1EC,#F3F1EC 3px,#E2DED4 3px,#E2DED4 6px)" }} />Recesso</span>
            <span><i style={{ background: "#FBEAEA" }} />Feriado</span>
            <span><i style={{ background: "#F6EEDB" }} />Intimação e prazo interno</span>
            <span><i style={{ background: "#0F1B33" }} />Vencimento</span>
          </div>
          <p className="lp-note">Simulação ilustrativa. Cada prazo deve ser conferido pelo advogado responsável, considerando a legislação aplicável, o tribunal e eventuais suspensões locais. O DireitoGest ajuda a organizar e calcular, mas não substitui essa conferência.</p>
        </Rv>
      </div>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

const DIA = [
  ["08:00", "Começa o dia", "Você abre o painel e vê os prazos da semana, as audiências do dia e o que a equipe tem para entregar. Sem caçar informação."],
  ["09:30", "Chega uma intimação", "Você registra o andamento no processo e cria o prazo. A data de vencimento e o prazo interno são calculados na hora."],
  ["11:00", "Novo cliente", "O cliente fechou o contrato. Em segundos você gera a procuração e o contrato de honorários já preenchidos com os dados dele."],
  ["14:00", "A equipe trabalha", "As tarefas viram cartões com responsável e prioridade. Cada pessoa sabe o que é dela, e você acompanha sem perguntar."],
  ["16:30", "Financeiro em dia", "As parcelas de honorários estão lançadas, as despesas do processo registradas e você sabe o que entra no mês."],
  ["18:00", "Fim do expediente", "Os relatórios mostram como foi a semana. Você vai para casa sabendo que nada ficou esquecido em uma planilha."],
]

export function UmDia() {
  const [i, setI] = useState(0)
  const [pausa, setPausa] = useState(false)
  const reduz = useRef(false)
  useEffect(() => { reduz.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches }, [])
  useEffect(() => {
    if (pausa || reduz.current) return
    const t = window.setTimeout(() => setI((n) => (n + 1) % DIA.length), 6000)
    return () => window.clearTimeout(t)
  }, [i, pausa])
  return <section className="lp-sec lp-white" aria-labelledby="lp-dia">
    <div className="lp-wrap">
      <Cabeca olho="Na prática" titulo={<span id="lp-dia">Um dia com o DireitoGest.</span>} texto="Do café ao fim do expediente, veja onde a plataforma entra na rotina do escritório." />
      <div className="lp-day">
        <div className="lp-day-list" role="tablist" aria-label="Momentos do dia">
          {DIA.map(([h, t], k) => <button key={h} role="tab" id={`lp-dia-t${k}`} aria-selected={i === k} aria-controls="lp-dia-p" className={`lp-day-item ${i === k ? "on" : ""}`} onClick={() => { setI(k); setPausa(true) }}><time>{h}</time><strong>{t}</strong></button>)}
        </div>
        <div className="lp-day-view" role="tabpanel" id="lp-dia-p" aria-labelledby={`lp-dia-t${i}`} onMouseEnter={() => setPausa(true)}>
          {!pausa && <div className="lp-progress" aria-hidden="true"><b key={i} /></div>}
          <div key={i} className="lp-fade" style={{ display: "grid", gap: 18 }}>
            <h3>{DIA[i][0]} · {DIA[i][1]}</h3>
            <p style={{ color: "#667085", fontSize: 16 }}>{DIA[i][2]}</p>
            <MiniTela tipo={i} />
          </div>
        </div>
      </div>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

const VS = [
  ["Prazos em agenda de papel e lembretes soltos", "Prazos calculados em dias úteis, num só calendário"],
  ["Peças montadas do zero a cada cliente", "Documentos gerados a partir de modelos"],
  ["Honorários controlados em planilha", "Financeiro ligado ao cliente e ao processo"],
  ["Informação do caso espalhada pela equipe", "Ficha do processo com histórico completo"],
  ["Tarefas combinadas por mensagem", "Quadro de tarefas com responsável e prazo"],
  ["Decisões baseadas na impressão", "Relatórios com os números do escritório"],
]

export function Comparacao() {
  return <section className="lp-sec lp-dark" aria-labelledby="lp-vs">
    <div className="lp-wrap">
      <Cabeca centro olho="A diferença" titulo={<span id="lp-vs">Gestão improvisada ou gestão integrada.</span>} />
      <Rv className="lp-vs">
        <div><h3><Minus size={20} className="no" />Do jeito tradicional</h3><ul>{VS.map(([a]) => <li key={a}><X size={17} className="no" />{a}</li>)}</ul></div>
        <div><h3><MarcaLogo size={22} />Com o DireitoGest</h3><ul>{VS.map(([, b]) => <li key={b}><Check size={17} className="yes" />{b}</li>)}</ul></div>
      </Rv>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

export function Financeiro() {
  return <section className="lp-sec" id="financeiro" aria-labelledby="lp-fin">
    <div className="lp-wrap lp-fin-grid">
      <Rv>
        <span className="lp-eyebrow">Financeiro jurídico</span>
        <h2 className="lp-h2" id="lp-fin">O escritório também é uma empresa.</h2>
        <p className="lp-lead">Saber quanto entra, quanto sai e quem está devendo é o que permite crescer com segurança. O financeiro do DireitoGest nasceu para a realidade da advocacia.</p>
        <ul className="lp-fin-list">
          <li><Wallet size={20} />Contratos de honorários com parcelamento</li>
          <li><CalendarDays size={20} />Contas a receber, a pagar e em atraso</li>
          <li><Briefcase size={20} />Despesas vinculadas ao processo e ao cliente</li>
          <li><Scale size={20} />RPV, precatório e alvará com valor líquido do cliente</li>
          <li><BarChart3 size={20} />Fluxo de caixa e receita por período</li>
        </ul>
        <p className="lp-quote">Menos tempo correndo atrás de pagamento. Mais clareza para decidir.</p>
      </Rv>
      <Rv d={120}><div className="lp-stage"><FinanceiroMock /></div></Rv>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

const EM_BREVE = [
  { I: Bot, t: "DireitoGest IA", p: "Assistente que entende o contexto do escritório para apoiar a rotina.", sub: ["IA Executora: ajuda a redigir e organizar", "IA Suporte: tira dúvidas sobre o sistema"], big: true },
  { I: Newspaper, t: "Captura de publicações", p: "Busca das publicações pelo número da OAB, direto para o processo." },
  { I: MessageCircle, t: "Integração com WhatsApp", p: "Conversas com clientes registradas no histórico do atendimento." },
  { I: Puzzle, t: "API, marca própria e controladoria", p: "Para escritórios que precisam integrar sistemas e padronizar o controle." },
]

export function EmBreve() {
  return <section className="lp-sec lp-dark" aria-labelledby="lp-breve">
    <div className="lp-wrap">
      <Cabeca olho="Em desenvolvimento" titulo={<span id="lp-breve">O que está chegando.</span>} texto="Somos transparentes sobre o que já existe e o que ainda está em construção. Os recursos abaixo estão no nosso plano de desenvolvimento e ainda não estão disponíveis." />
      <div className="lp-soon">
        {EM_BREVE.map(({ I, t, p, sub, big }, k) => <Rv key={t} d={(k % 3) * 80} className={`lp-soon-card ${big ? "big" : ""}`}>
          <I size={26} className="lp-soon-ic" aria-hidden="true" />
          <span className="lp-tag-soon">EM BREVE</span>
          <h3>{t}</h3><p>{p}</p>
          {sub && <div className="sub">{sub.map((s) => <span key={s}>{s}</span>)}</div>}
        </Rv>)}
      </div>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

export function Seguranca() {
  const itens = [
    [KeyRound, "Acesso com login individual e recuperação de senha por e-mail"],
    [Users, "Permissões por perfil: cada pessoa vê o que precisa"],
    [Lock, "Isolamento dos dados de cada escritório no banco de dados"],
    [ShieldCheck, "Processos sigilosos com acesso restrito"],
    [FileSpreadsheet, "Registro das ações feitas no sistema"],
    [Cloud, "Infraestrutura em nuvem com conexão criptografada (HTTPS)"],
  ] as const
  return <section className="lp-sec lp-white" aria-labelledby="lp-seg">
    <div className="lp-wrap lp-sec-grid">
      <Rv className="lp-layers" >
        <div className="lp-layer l1" aria-hidden="true"><Database size={22} />Dados do escritório</div>
        <div className="lp-layer l2" aria-hidden="true"><Users size={22} />Permissões por perfil</div>
        <div className="lp-layer l3" aria-hidden="true"><ShieldCheck size={22} />Acesso autenticado</div>
      </Rv>
      <Rv d={100}>
        <span className="lp-eyebrow">Segurança e LGPD</span>
        <h2 className="lp-h2" id="lp-seg">Os dados dos seus clientes tratados com seriedade.</h2>
        <p className="lp-lead">Escritórios lidam com informações sensíveis todos os dias. Por isso a segurança foi pensada desde a base da plataforma, com atenção aos princípios da LGPD.</p>
        <ul className="lp-sec-list">{itens.map(([I, t]) => <li key={t}><I size={18} />{t}</li>)}</ul>
      </Rv>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

export function Migracao() {
  const passos = [
    ["01", "Exporte o que você já tem", "Planilhas de clientes e processos em Excel ou CSV, do jeito que estão hoje."],
    ["02", "Importe em minutos", "O DireitoGest reconhece as colunas, mostra uma prévia e ignora os registros duplicados."],
    ["03", "Comece a trabalhar", "Com a base no lugar, cadastre prazos, gere documentos e convide a equipe."],
  ]
  return <section className="lp-sec" aria-labelledby="lp-mig">
    <div className="lp-wrap">
      <Cabeca olho="Migração" titulo={<span id="lp-mig">Trocar de sistema não precisa ser um projeto.</span>} texto="Você não começa do zero. Traga a base que já existe e siga em frente." />
      <div className="lp-mig">{passos.map(([n, t, p], i) => <Rv key={n} d={i * 100}><strong>{n}</strong><h3>{t}</h3><p>{p}</p></Rv>)}</div>
      <Rv className="lp-mig-cta"><a className="lp-btn lp-btn-navy" href={LINKS.cadastro}><Upload size={17} />Começar e importar minha base</a><span>Modelo de planilha disponível dentro do sistema.</span></Rv>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

type IdPlano = "start" | "escritorio" | "elite"
type Faixa = 3 | 10 | 30
const FAIXAS: Faixa[] = [3, 10, 30]
const LIMITES: Record<Faixa, string> = { 3: "500 processos ativos · 3 OABs monitoradas · 20 GB · 300 ações de IA/mês", 10: "2.000 processos ativos · 10 OABs monitoradas · 100 GB · 1.000 ações de IA/mês", 30: "10.000 processos ativos · 30 OABs monitoradas · 500 GB · 3.000 ações de IA/mês" }
const LIMITES_ELITE: Record<Faixa, string> = { 3: "Processos ilimitados · 3 OABs monitoradas · 50 GB · 600 ações de IA/mês", 10: "Processos ilimitados · 10 OABs monitoradas · 250 GB · 2.000 ações de IA/mês", 30: "Processos ilimitados · 30 OABs monitoradas · 1 TB · 6.000 ações de IA/mês" }
type Rec = { t: string; breve?: boolean; nivel: 0 | 1 | 2 }
const RECURSOS_PLANO: { grupo: string; itens: Rec[] }[] = [
  { grupo: "Essencial", itens: [
    { t: "Processos, partes e andamentos", nivel: 0 }, { t: "Prazos em dias úteis e agenda", nivel: 0 }, { t: "Clientes e funil de atendimento", nivel: 0 },
    { t: "Documentos e modelos com variáveis", nivel: 0 }, { t: "Financeiro e honorários", nivel: 0 }, { t: "Tarefas e registro de horas", nivel: 0 },
    { t: "Importação por planilha", nivel: 0 }, { t: "DireitoGest IA", breve: true, nivel: 0 }, { t: "Captura de publicações pela OAB", breve: true, nivel: 0 },
  ] },
  { grupo: "Gestão e cliente", itens: [
    { t: "Relatórios e indicadores (BI)", nivel: 1 }, { t: "Portal do cliente", nivel: 1 }, { t: "Assinatura eletrônica", nivel: 1 }, { t: "Processos sigilosos", nivel: 1 },
    { t: "Metas da equipe", breve: true, nivel: 1 }, { t: "Campos personalizados", breve: true, nivel: 1 }, { t: "Integração com WhatsApp", breve: true, nivel: 1 },
  ] },
  { grupo: "Controle total", itens: [
    { t: "Processos ilimitados", nivel: 2 }, { t: "Fluxos automáticos", breve: true, nivel: 2 }, { t: "Jurimetria", nivel: 2 },
    { t: "API para integrações", breve: true, nivel: 2 }, { t: "Marca própria", breve: true, nivel: 2 }, { t: "Controladoria jurídica", breve: true, nivel: 2 },
  ] },
]
const NIVEIS: { id: IdPlano; nome: string; desc: string; precos: Record<Faixa, number>; n: 0 | 1 | 2 }[] = [
  { id: "start", n: 0, nome: "Start", precos: { 3: 97, 10: 197, 30: 397 }, desc: "Tudo o que o escritório precisa para funcionar no dia a dia." },
  { id: "escritorio", n: 1, nome: "Escritório", precos: { 3: 297, 10: 497, 30: 897 }, desc: "Tudo do Start, mais relatórios, portal do cliente e assinatura eletrônica." },
  { id: "elite", n: 2, nome: "Elite", precos: { 3: 597, 10: 997, 30: 1697 }, desc: "Todos os recursos, processos ilimitados, fluxos automáticos e jurimetria." },
]
const real = (v: number) => v.toLocaleString("pt-BR", { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 })
const precoExibido = (preco: number, anual: boolean) => (anual ? real(Math.round(((preco * 10) / 12) * 100) / 100) : real(preco))

function CartaoNivel({ n, faixa, anual, d }: { n: typeof NIVEIS[number]; faixa: Faixa; anual: boolean; d: number }) {
  const preco = n.precos[faixa]
  const pop = n.id === "escritorio"
  return <Rv d={d} className={`lp-plan ${pop ? "pop" : ""} ${n.id === "elite" ? "elite" : ""}`}>
    {pop && <span className="lp-pop">MAIS POPULAR</span>}
    <h3>{n.nome}</h3>
    <p className="desc">{n.desc}</p>
    <div className="lp-users"><Users size={16} />Até {faixa} usuários</div>
    <div className="lp-price"><small>R$</small><strong key={`${faixa}-${anual}`} className="lp-price-n">{precoExibido(preco, anual)}</strong><span>/mês</span></div>
    <p className="lp-price-sub">{anual ? <>R$ {real(preco * 10)} por ano · <b>economia de R$ {real(preco * 2)}</b></> : "Cobrança mensal"}</p>
    <a className={`lp-btn ${pop || n.id === "elite" ? "lp-btn-gold" : "lp-btn-navy"}`} href={LINKS.plano(n.id, faixa)}>Começar teste grátis</a>
    <p className="lp-limites">{(n.id === "elite" ? LIMITES_ELITE : LIMITES)[faixa]}</p>
    <div className="lp-feat">
      {RECURSOS_PLANO.map((g) => <div key={g.grupo}>
        <span className="g">{g.grupo}</span>
        <ul>{g.itens.map((r) => {
          const tem = r.nivel <= n.n
          return <li key={r.t} className={tem ? "" : "off"}>{tem ? <Check size={15} /> : <Minus size={15} />}<span>{r.t}</span>{r.breve && tem && <span className="s">EM BREVE</span>}</li>
        })}</ul>
      </div>)}
    </div>
  </Rv>
}

export function Planos() {
  const [anual, setAnual] = useState(false)
  const [faixa, setFaixa] = useState<Faixa>(3)
  const [tabela, setTabela] = useState(false)
  return <section className="lp-sec" id="planos" aria-labelledby="lp-pl" style={{ background: "#F3F0E8" }}>
    <div className="lp-wrap" style={{ textAlign: "center" }}>
      <Cabeca centro olho="Planos" titulo={<span id="lp-pl">Escolha os recursos. Depois, o tamanho da equipe.</span>} texto="Cada plano libera um conjunto de recursos, e o preço acompanha quantas pessoas vão usar. Um escritório pequeno pode ter tudo sem pagar o preço de um grande. Teste grátis por 7 dias, sem cartão de crédito." />
      <div className="lp-plan-ctrl">
        <div className="lp-toggle" role="group" aria-label="Quantas pessoas vão usar">
          {FAIXAS.map((f) => <button key={f} className={faixa === f ? "on" : ""} aria-pressed={faixa === f} onClick={() => setFaixa(f)}>Até {f} pessoas</button>)}
        </div>
        <div className="lp-toggle" role="group" aria-label="Forma de pagamento">
          <button className={!anual ? "on" : ""} aria-pressed={!anual} onClick={() => setAnual(false)}>Mensal</button>
          <button className={anual ? "on" : ""} aria-pressed={anual} onClick={() => setAnual(true)}>Anual <em>2 meses grátis</em></button>
        </div>
      </div>
      <div className="lp-plans lp-plans-niveis" style={{ textAlign: "left" }}>
        {NIVEIS.map((n, i) => <CartaoNivel key={n.id} n={n} faixa={faixa} anual={anual} d={i * 90} />)}
      </div>
      <button className="lp-btn lp-btn-ghost lp-ver-mais" aria-expanded={tabela} aria-controls="lp-tabela-planos" onClick={() => setTabela(!tabela)}>
        {tabela ? <>Esconder tabela de preços <Minus size={17} /></> : <>Ver os 9 planos lado a lado <Plus size={17} /></>}
      </button>
      {tabela && <div id="lp-tabela-planos" className="lp-tab-planos">
        <table>
          <thead><tr><th>Plano</th>{FAIXAS.map((f) => <th key={f}>Até {f} usuários</th>)}</tr></thead>
          <tbody>{NIVEIS.map((n) => <tr key={n.id}><th>{n.nome}</th>{FAIXAS.map((f) => <td key={f}><a href={LINKS.plano(n.id, f)}>R$ {precoExibido(n.precos[f], anual)}<small>/mês</small></a></td>)}</tr>)}</tbody>
        </table>
      </div>}
      <div className="lp-terms">
        <span><BadgeCheck size={16} />7 dias grátis</span><span><BadgeCheck size={16} />Sem taxa de ativação</span><span><BadgeCheck size={16} />Sem fidelidade</span><span><BadgeCheck size={16} />Usuário adicional por R$ 29/mês</span>
      </div>
      <p className="lp-plan-note">Precisou de mais pessoas do que o plano permite? Adicione usuários por R$ 29 por mês cada, ou passe para a faixa seguinte. Acima de 30 usuários, cada pessoa a mais custa R$ 20 por mês. Recursos marcados como “em breve” ainda estão em desenvolvimento e serão liberados nos planos indicados quando ficarem prontos.</p>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

export function Fundadores() {
  return <section className="lp-sec" style={{ paddingTop: 0, background: "#F3F0E8" }} aria-labelledby="lp-fund">
    <div className="lp-wrap">
      <Rv className="lp-found">
        <div style={{ position: "relative", zIndex: 1 }}>
          <span className="lp-eyebrow">Escritórios fundadores</span>
          <h2 id="lp-fund">Faça parte dos primeiros escritórios do DireitoGest.</h2>
          <p>Estamos no começo e queremos construir o próximo passo junto com quem usa. Os primeiros escritórios têm contato direto com a equipe e voz ativa sobre o que vem a seguir.</p>
          <a className="lp-btn lp-btn-navy" href={LINKS.cadastro} style={{ marginTop: 28 }}>Quero ser um escritório fundador <ArrowRight size={17} /></a>
        </div>
        <div className="lp-found-box">
          <div><Sparkles size={20} />Sugestões ouvidas diretamente pela equipe</div>
          <div><MessageCircle size={20} />Canal próximo para dúvidas e suporte</div>
          <div><Clock3 size={20} />Acesso aos novos recursos assim que forem liberados</div>
          <div><LayoutDashboard size={20} />Ajuda para organizar a base na chegada</div>
        </div>
      </Rv>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

const FAQ: [string, string][] = [
  ["O que é o DireitoGest?", "É um software de gestão jurídica para advogados e escritórios de advocacia. Ele reúne processos, prazos, clientes, documentos, agenda, tarefas e financeiro em uma única plataforma online."],
  ["Vale a pena se eu advogo sozinho?", "Vale ainda mais. Quem trabalha sozinho não tem colega para lembrar do prazo nem para montar a procuração. O plano Start para até 3 pessoas custa R$ 97 por mês, e um único prazo protegido ou honorário cobrado em dia já paga muitos meses de assinatura."],
  ["Meu escritório é pequeno e funciona com planilha. Por que mudar?", "Planilha não avisa prazo, não conta dias úteis, não gera documento e não mostra quem está atrasado no pagamento. Ela funciona até o dia em que alguém esquece de atualizar. O DireitoGest importa a sua planilha atual, então você não perde o que já organizou."],
  ["Preciso instalar alguma coisa?", "Não. O DireitoGest funciona direto no navegador, no computador, no tablet ou no celular. Basta criar a conta e começar a usar."],
  ["Como funciona o teste grátis?", "Você cria a conta com e-mail e senha e usa a plataforma por 7 dias, sem informar cartão de crédito. Ao final, escolhe o plano que faz sentido para o seu escritório."],
  ["O sistema calcula prazos automaticamente?", "Sim. Ao informar a data e a quantidade de dias, o DireitoGest conta em dias úteis, desconsiderando fins de semana, feriados e o recesso forense, e sugere um prazo interno. A conferência final do prazo continua sendo do advogado responsável."],
  ["Posso importar meus clientes e processos?", "Sim. É possível importar clientes e processos a partir de planilhas em Excel ou CSV. O sistema reconhece as colunas, mostra uma prévia e evita registros duplicados."],
  ["Consigo gerar procurações e contratos?", "Sim. Você usa os modelos prontos ou cria os seus com variáveis, e o documento sai preenchido com os dados do cliente, do processo e do escritório. Depois é possível imprimir, salvar em PDF ou baixar em Word."],
  ["Como funciona o controle de acesso da equipe?", "Cada pessoa tem o próprio login e um perfil de permissão. Assim, cada membro vê e altera apenas o que faz sentido para a função dele, e as ações ficam registradas."],
  ["Meus dados ficam seguros?", "A plataforma usa conexão criptografada, acesso autenticado e isolamento dos dados de cada escritório. A segurança foi pensada desde a base, com atenção aos princípios da LGPD."],
  ["Existe taxa de ativação ou fidelidade?", "Não. Não há taxa de ativação nem contrato de fidelidade. Você pode cancelar quando quiser."],
  ["Posso adicionar mais usuários?", "Sim. Cada plano tem uma faixa de usuários (até 3, até 10 ou até 30), e é possível adicionar usuários extras por R$ 29 por mês cada ou passar para a faixa seguinte. Acima de 30 usuários, cada usuário a mais custa R$ 20 por mês."],
  ["O DireitoGest captura publicações?", "A captura de publicações pela OAB está em desenvolvimento e será lançada em breve. Hoje você registra os andamentos e prazos diretamente no processo."],
  ["Posso trocar de plano depois?", "Sim. Você pode mudar os recursos ou a quantidade de usuários conforme o escritório cresce, sem perder nenhum dado."],
]

export function Faq() {
  return <section className="lp-sec lp-white" id="faq" aria-labelledby="lp-faq">
    <div className="lp-wrap">
      <Cabeca centro olho="Dúvidas frequentes" titulo={<span id="lp-faq">Perguntas que todo escritório faz.</span>} />
      <Rv className="lp-faq">{FAQ.map(([q, a]) => <details key={q}><summary>{q}<Plus size={20} aria-hidden="true" /></summary><div className="ans"><div><p>{a}</p></div></div></details>)}</Rv>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

export function CtaFinal({ logado }: { logado: boolean }) {
  return <section className="lp-final" aria-labelledby="lp-cta">
    <div className="lp-wrap">
      <Rv><div className="lp-final-mark"><MarcaLogo size={40} /></div></Rv>
      <Rv d={80}><h2 id="lp-cta">O próximo prazo já está correndo. <em>Ele está seguro?</em></h2></Rv>
      <Rv d={160}><p>Crie a conta em 1 minuto, importe seus clientes e veja, em 7 dias, o escritório inteiro em um só lugar. Se não fizer diferença, você não paga nada.</p></Rv>
      <Rv d={240}>
        <a className="lp-btn lp-btn-gold" href={LINKS.cadastro}>Começar teste grátis <ArrowRight size={18} /></a>
        <small>Sem cartão de crédito · Sem taxa de ativação · Sem fidelidade</small>
      </Rv>
    </div>
  </section>
}

export function Rodape() {
  return <footer className="lp-foot">
    <div className="lp-wrap">
      <div className="lp-foot-grid">
        <div>
          <a href="/" className="lp-logo" aria-label="DireitoGest"><MarcaLogo size={28} /><strong>Direito<span className="lp-gold">Gest</span></strong></a>
          <p>Software de gestão jurídica para advogados e escritórios de advocacia. Tecnologia para a Justiça.</p>
        </div>
        <div><h2 className="lp-foot-h">Produto</h2><ul><li><a href="#recursos">Recursos</a></li><li><a href="#prazos">Prazos</a></li><li><a href="#financeiro">Financeiro</a></li><li><a href="#planos">Planos</a></li><li><a href="#faq">Dúvidas frequentes</a></li></ul></div>
        <div><h2 className="lp-foot-h">Acesso</h2><ul><li><a href={LINKS.entrar}>Entrar</a></li><li><a href={LINKS.cadastro}>Criar conta grátis</a></li><li><a href="/recuperar-senha">Esqueci minha senha</a></li><li><a href="/termos">Termos de Uso</a></li><li><a href="/privacidade">Política de Privacidade</a></li></ul></div>
      </div>
      <div className="lp-foot-bot">
        <span>© {new Date().getFullYear()} DireitoGest · Growthfy Tech. Todos os direitos reservados.</span>
        <span><a href="/termos">Termos de Uso</a> · <a href="/privacidade">Política de Privacidade</a></span>
      </div>
    </div>
  </footer>
}
