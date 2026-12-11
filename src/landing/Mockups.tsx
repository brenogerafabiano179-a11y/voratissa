import { useEffect, useState } from "react"
import { BookOpen, Calendar, CheckCircle2, CircleDollarSign, Download, FileText, FolderOpen, Gavel, LayoutDashboard, Printer, Scale, Users } from "lucide-react"
import { MarcaLogo } from "../components/Logo"

/** Moldura de janela de navegador com o endereço do sistema. */
export function Janela({ endereco = "app.direitogest.com.br", children, className = "" }: { endereco?: string; children: React.ReactNode; className?: string }) {
  return <div className={`lp-win ${className}`} aria-hidden="true">
    <div className="lp-win-bar"><i /><i /><i /><span>{endereco}</span></div>
    {children}
  </div>
}

/* ------------------------------------------------------------------ */
/* Painel do hero                                                       */

export function PainelMock() {
  const [agora, setAgora] = useState(0)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const t = window.setInterval(() => setAgora((n) => (n + 1) % 3), 3200)
    return () => window.clearInterval(t)
  }, [])
  const prazos = [
    ["Contestação", "Processo demonstrativo A", "Vence hoje", "r"],
    ["Manifestação sobre laudo", "Processo demonstrativo B", "Faltam 2 dias", "y"],
    ["Recurso inominado", "Processo demonstrativo C", "Faltam 6 dias", "b"],
    ["Réplica", "Processo demonstrativo D", "Faltam 9 dias", "b"],
  ] as const
  const atividades = ["Andamento registrado no processo A", "Contrato de honorários gerado", "Tarefa concluída pela equipe"]
  return <div className="lp-app">
    <aside className="lp-app-side">
      <div className="lg"><MarcaLogo size={16} />DireitoGest</div>
      <b>TRABALHO</b>
      <span className="it on"><LayoutDashboard />Início</span><span className="it"><Scale />Processos</span><span className="it"><Calendar />Prazos e agenda</span><span className="it"><Gavel />Audiências</span><span className="it"><CheckCircle2 />Tarefas</span>
      <b>RELACIONAMENTO</b>
      <span className="it"><Users />Clientes</span><span className="it"><FolderOpen />Documentos</span>
      <b>ESCRITÓRIO</b>
      <span className="it"><CircleDollarSign />Financeiro</span><span className="it"><BookOpen />Relatórios</span>
    </aside>
    <div className="lp-app-main">
      <div className="lp-app-hi"><div><h4>Bom dia, Dr. Rafael</h4><p>Quinta-feira · dados ilustrativos</p></div><span className="lp-live">Atualizado agora</span></div>
      <div className="lp-kpis">
        <div className="lp-kpi"><span>Processos ativos</span><strong>128</strong><small>+4 este mês</small></div>
        <div className="lp-kpi"><span>Prazos próximos</span><strong>9</strong><small className="w">2 nesta semana</small></div>
        <div className="lp-kpi"><span>Tarefas pendentes</span><strong>14</strong><small>6 concluídas hoje</small></div>
        <div className="lp-kpi"><span>A receber</span><strong>R$ 38,4 mil</strong><small>no mês</small></div>
      </div>
      <div className="lp-two">
        <div className="lp-panel"><h5>Próximos prazos <span style={{ color: "#8A6A20" }}>Ver agenda</span></h5>
          {prazos.map(([t, p, s, c], i) => <div className="lp-row" key={t} style={{ background: i === agora ? "#FBF8F0" : undefined, transition: "background .5s", borderRadius: 6 }}>
            <span className="lp-dot" style={{ background: c === "r" ? "#C24444" : c === "y" ? "#B8791F" : "#345F98" }} />
            <div className="t"><b>{t}</b><small>{p}</small></div><span className={`lp-pill ${c}`}>{s}</span></div>)}
        </div>
        <div className="lp-panel"><h5>Receita recebida <span style={{ color: "#5B6475" }}>6 meses</span></h5>
          <div className="lp-bars">{[38, 52, 46, 64, 58, 82].map((h, i) => <i key={i} style={{ height: `${h}%`, animationDelay: `${0.6 + i * 0.08}s` }} className={i === 5 ? "" : "n"} />)}</div>
          <div style={{ marginTop: 10, borderTop: "1px solid #F1EEE8", paddingTop: 8 }}>
            {atividades.map((a, i) => <div key={a} style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 10, color: "#5B6475", padding: "3px 0", fontWeight: i === agora ? 600 : 400 }}><CheckCircle2 size={11} color="#23704F" />{a}</div>)}
          </div>
        </div>
      </div>
      <div className="lp-panel" style={{ display: "flex", gap: 14, alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}><span className="lp-pill o">14:30</span><div><b style={{ fontSize: 11 }}>Audiência de conciliação</b><div style={{ fontSize: 9.5, color: "#5B6475" }}>Sala virtual · processo demonstrativo E</div></div></div>
        <span className="lp-pill g">Confirmada</span>
      </div>
    </div>
  </div>
}

/* ------------------------------------------------------------------ */
/* Telas das áreas                                                      */

export function ProcessoMock() {
  return <Janela endereco="app.direitogest.com.br/processo">
    <div className="lp-pad">
      <div className="lp-proc-h"><div><small>0001234-56.2026.8.08.0024 · exemplo</small><h4>Indenização por danos morais</h4>
        <div style={{ display: "flex", gap: 6, marginTop: 6 }}><span className="lp-pill g">Ativo</span><span className="lp-pill b">Cível</span><span className="lp-pill o">Conhecimento</span></div></div>
        <span className="lp-chip"><FileText size={11} />Gerar documento</span></div>
      <div className="lp-tabs"><span>Resumo</span><span className="on">Andamentos</span><span>Prazos</span><span>Partes</span><span>Documentos</span><span>Comentários</span></div>
      <div className="lp-tl">
        <div><time>Hoje</time><i /><span><b>Intimação para contestar</b><br /><span style={{ color: "#5B6475" }}>Prazo de 15 dias úteis criado e calculado</span></span></div>
        <div><time>Ontem</time><i className="n" /><span><b>Juntada de documentos</b><br /><span style={{ color: "#5B6475" }}>Procuração e contrato anexados</span></span></div>
        <div><time>12/11</time><i className="n" /><span><b>Comentário da equipe</b><br /><span style={{ color: "#5B6475" }}>“Cliente enviou os comprovantes.”</span></span></div>
        <div><time>05/11</time><i className="n" /><span><b>Distribuição</b><br /><span style={{ color: "#5B6475" }}>1ª Vara Cível · dados ilustrativos</span></span></div>
      </div>
    </div>
  </Janela>
}

export function CalendarioMock() {
  const dias: [string, string][] = []
  // Dezembro/2026 começa numa terça (1 = ter). Grade de seg a dom.
  dias.push(["", "x"])
  for (let d = 1; d <= 31; d++) {
    const semana = (d + 1) % 7 // 0 = dom, 6 = sáb
    let c = semana === 0 || semana === 6 ? "x" : ""
    if (d >= 20) c = "rc"
    if (d === 16) c = "ii"
    if (d === 18) c = "d"
    dias.push([String(d), c])
  }
  return <Janela endereco="app.direitogest.com.br/prazos">
    <div className="lp-pad">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
        <b style={{ fontFamily: "Fraunces, serif", fontSize: 14, color: "#0F1B33" }}>Dezembro de 2026</b>
        <div style={{ display: "flex", gap: 6 }}><span className="lp-pill y">Prazo interno</span><span className="lp-pill b" style={{ background: "#0F1B33", color: "#C9A24A" }}>Vencimento</span></div>
      </div>
      <div className="lp-cal">
        {["S", "T", "Q", "Q", "S", "S", "D"].map((d, i) => <b key={i}>{d}</b>)}
        {dias.map(([n, c], i) => <span key={i} className={c}>{n}</span>)}
      </div>
      <div style={{ marginTop: 10, fontSize: 10.5, color: "#5B6475", display: "flex", gap: 10, alignItems: "center" }}><span style={{ width: 14, height: 10, borderRadius: 3, background: "repeating-linear-gradient(-45deg,#F3F1EC,#F3F1EC 3px,#E2DED4 3px,#E2DED4 6px)" }} />Recesso forense (20/12 a 20/01) · exemplo ilustrativo</div>
    </div>
  </Janela>
}

export function FunilMock() {
  const colunas: [string, [string, string][]][] = [
    ["Novo contato", [["Mariana C.", "Trabalhista · indicação"], ["João P.", "Consumidor · site"]]],
    ["Atendimento", [["Construtora Alfa", "Empresarial · reunião"]]],
    ["Proposta", [["Paulo R.", "Previdenciário"]]],
    ["Contrato assinado", [["Clínica Beta", "Cível · honorários"]]],
  ]
  return <Janela endereco="app.direitogest.com.br/clientes">
    <div className="lp-kanban">{colunas.map(([nome, cards], ci) => <div className="lp-col" key={nome}><b>{nome}<span>{cards.length}</span></b>
      {cards.map(([t, s], i) => <div key={t} className={`lp-card ${ci === 1 && i === 0 ? "moving" : ""}`}>{t}<small>{s}</small></div>)}
    </div>)}</div>
  </Janela>
}

export function DocumentoMock() {
  return <Janela endereco="app.direitogest.com.br/documentos">
    <div className="lp-doc">
      <h6>PROCURAÇÃO AD JUDICIA ET EXTRA</h6>
      <p><b>OUTORGANTE:</b> <span className="lp-fill">Ana Lúcia Ferreira</span>, <span className="lp-fill">casada</span>, <span className="lp-fill">professora</span>, inscrita no CPF sob o nº <span className="lp-fill">000.000.000-00</span>, residente em <span className="lp-fill">Vitória/ES</span>.</p>
      <p><b>OUTORGADO:</b> <span className="lp-fill">Dr. Rafael Moreira</span>, advogado inscrito na <span className="lp-fill">OAB/ES nº 00.000</span>, com endereço profissional em <span className="lp-fill">Vitória/ES</span>.</p>
      <p><b>PODERES:</b> pelo presente instrumento, a outorgante nomeia e constitui o outorgado seu bastante procurador, conferindo-lhe os poderes da cláusula ad judicia et extra para o foro em geral...</p>
      <p style={{ textAlign: "right" }}><span className="lp-fill">Vitória</span>, <span className="lp-fill">10 de dezembro de 2026</span>.</p>
    </div>
    <div className="lp-doc-bar"><span className="lp-chip"><Printer size={11} />Imprimir ou PDF</span><span className="lp-chip"><Download size={11} />Baixar Word</span><span className="lp-chip gold" style={{ marginLeft: "auto" }}>Salvar em Documentos</span></div>
  </Janela>
}

export function FinanceiroMock() {
  return <Janela endereco="app.direitogest.com.br/financeiro">
    <div className="lp-fin">
      <div className="lp-fin-k">
        <div className="lp-kpi"><span>Recebido no mês</span><strong>R$ 42,7 mil</strong><small>dados ilustrativos</small></div>
        <div className="lp-kpi"><span>A receber</span><strong>R$ 18,2 mil</strong><small>6 lançamentos</small></div>
        <div className="lp-kpi"><span>Em atraso</span><strong>R$ 3,1 mil</strong><small className="w">régua de cobrança ativa</small></div>
      </div>
      <div className="lp-panel"><h5>Entradas e saídas <span style={{ color: "#5B6475" }}>12 meses</span></h5>
        <svg className="lp-line" viewBox="0 0 400 90" width="100%" preserveAspectRatio="none">
          <path d="M0 70 L36 64 L72 66 L108 52 L144 56 L180 44 L216 46 L252 34 L288 38 L324 26 L360 22 L400 14" fill="none" stroke="#C9A24A" strokeWidth="2.5" className="l" />
          <path d="M0 80 L36 78 L72 79 L108 74 L144 76 L180 72 L216 73 L252 70 L288 71 L324 68 L360 67 L400 65" fill="none" stroke="#B9C2D2" strokeWidth="2" className="l" />
        </svg>
      </div>
      <div className="lp-panel"><h5>Valores judiciais</h5>
        <div className="lp-row"><div className="t"><b>RPV · processo demonstrativo</b><small>Honorários de 30% calculados</small></div><span className="lp-pill g">Líquido do cliente</span></div>
        <div className="lp-row"><div className="t"><b>Alvará · processo demonstrativo</b><small>Aguardando levantamento</small></div><span className="lp-pill y">Alvará expedido</span></div>
      </div>
    </div>
  </Janela>
}

export function TarefasMock() {
  const colunas: [string, [string, string, string][]][] = [
    ["A fazer", [["Preparar réplica", "Alta", "r"], ["Juntar procuração", "Média", "b"]]],
    ["Em andamento", [["Audiência de instrução", "Urgente", "r"]]],
    ["Revisão", [["Petição inicial", "Média", "b"]]],
    ["Concluída", [["Protocolo de recurso", "Alta", "g"]]],
  ]
  return <Janela endereco="app.direitogest.com.br/tarefas">
    <div className="lp-kanban">{colunas.map(([nome, cards], ci) => <div className="lp-col" key={nome}><b>{nome}<span>{cards.length}</span></b>
      {cards.map(([t, p, c], i) => <div key={t} className={`lp-card ${ci === 0 && i === 0 ? "moving" : ""}`}><span className={`lp-pill ${c}`} style={{ fontSize: 8.5 }}>{p}</span><div style={{ marginTop: 5 }}>{t}</div><small>Equipe · exemplo</small></div>)}
    </div>)}</div>
  </Janela>
}

export function RelatoriosMock() {
  const areas: [string, number][] = [["Cível", 86], ["Trabalhista", 64], ["Previdenciário", 48], ["Consumidor", 36], ["Família", 22]]
  return <Janela endereco="app.direitogest.com.br/relatorios">
    <div className="lp-rep">
      <div className="lp-panel"><h5>Processos por área</h5>
        <div className="lp-hbar">{areas.map(([a, v], i) => <div key={a}><span><b style={{ fontWeight: 500 }}>{a}</b><b>{v}</b></span><i><b style={{ width: `${v}%`, animationDelay: `${0.2 + i * 0.1}s` }} /></i></div>)}</div>
      </div>
      <div className="lp-panel"><h5>Prazos cumpridos com folga</h5>
        <div className="lp-donut">
          <svg width="88" height="88" viewBox="0 0 42 42"><circle cx="21" cy="21" r="15.9" fill="none" stroke="#ECE9E2" strokeWidth="5" /><circle cx="21" cy="21" r="15.9" fill="none" stroke="#C9A24A" strokeWidth="5" strokeDasharray="82 18" strokeDashoffset="25" strokeLinecap="round" /></svg>
          <div><strong style={{ font: "600 22px Fraunces, serif", color: "#0F1B33" }}>82%</strong><div style={{ fontSize: 10, color: "#5B6475" }}>exemplo ilustrativo</div></div>
        </div>
        <div style={{ marginTop: 10, display: "grid", gap: 4, fontSize: 10.5 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>Teses no banco</span><b>34</b></div>
          <div style={{ display: "flex", justifyContent: "space-between" }}><span>Jurisprudências salvas</span><b>112</b></div>
        </div>
      </div>
    </div>
  </Janela>
}

/** Mini telas da seção "Um dia com o DireitoGest". */
export function MiniTela({ tipo }: { tipo: number }) {
  if (tipo === 0) return <div className="lp-stage" style={{ padding: 18 }}><Janela><PainelMock /></Janela></div>
  if (tipo === 1) return <div className="lp-stage" style={{ padding: 18 }}><ProcessoMock /></div>
  if (tipo === 2) return <div className="lp-stage" style={{ padding: 18 }}><DocumentoMock /></div>
  if (tipo === 3) return <div className="lp-stage" style={{ padding: 18 }}><TarefasMock /></div>
  if (tipo === 4) return <div className="lp-stage" style={{ padding: 18 }}><FinanceiroMock /></div>
  return <div className="lp-stage" style={{ padding: 18 }}><RelatoriosMock /></div>
}

