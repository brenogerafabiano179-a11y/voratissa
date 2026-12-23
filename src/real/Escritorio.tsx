import { ListaAssinaturas } from "./Assinaturas"
import { useMemo, useState } from "react"
import { Calculator } from "lucide-react"
import { Badge, Button, Card, Input, PageTitle, SectionHeading, Select, Table, Tabs } from "../components/ui"
import { data, dataHora, db, hojeISO, mensagemErro, moeda, moedaCurta, useConsulta, type Linha } from "../lib/dados"
import { aviso, Carregando, PaginaLista, rotulos, useEscritorio } from "./Base"
import { camposLancamento, colunasLancamento, ListaDocumentos } from "./Trabalho"
import { ComRecurso } from "../lib/plano"
import { GerarDocumento, VARIAVEIS } from "./Pecas"

/* ================================================================== */
/* DOCUMENTOS                                                           */

export function Documentos() {
  const [aba, setAba] = useState("Arquivos")
  const [gerar, setGerar] = useState<string | null>(null)
  return <div className="page">
    <PageTitle title="Documentos" subtitle="Arquivos e modelos do escritório" />
    <Tabs items={["Arquivos", "Modelos", "Assinaturas"]} active={aba} onChange={setAba} />
    {aba === "Arquivos" && <ListaDocumentos embutido />}
    {aba === "Assinaturas" && <ListaAssinaturas />}
    {aba === "Modelos" && <><PaginaLista embutido titulo="Modelos de documento" tabela="modelos_documento" ordem={{ coluna: "nome", asc: true }} nomeItem="modelo"
      vazio={{ titulo: "Nenhum modelo salvo", texto: "Guarde suas petições, contratos e procurações padrão para reaproveitar." }}
      acoes={<Button onClick={() => setGerar("")}>Gerar documento</Button>}
      aoAbrir={(l) => { if (l.escritorio_id) return false; setGerar(l.id) }}
      colunas={[{ rotulo: "Modelo", render: (l) => <div><strong>{l.nome}</strong><br /><small className="x-muted">{l.escritorio_id ? "Do escritório" : "Padrão do DireitoGest"}</small></div>, busca: (l) => l.nome }, { rotulo: "Categoria", render: (l) => l.categoria }, { rotulo: "Área", render: (l) => l.area ?? "—" }, { rotulo: "Usos", render: (l) => l.usos ?? 0 },
        { rotulo: "", render: (l) => <Button variant="primary" onClick={(e) => { e.stopPropagation(); setGerar(l.id) }}>Gerar</Button> }]}
      campos={[{ chave: "nome", rotulo: "Nome do modelo", obrigatorio: true }, { chave: "categoria", rotulo: "Categoria", tipo: "lista", obrigatorio: true, opcoes: [["Petição", "Petição"], ["Contrato", "Contrato"], ["Procuração", "Procuração"], ["Notificação", "Notificação"], ["Parecer", "Parecer"], ["Outro", "Outro"]] }, { chave: "area", rotulo: "Área", tipo: "lista", opcoes: rotulos.areas }, { chave: "conteudo_html", rotulo: "Texto do modelo", tipo: "area", obrigatorio: true }]} />
      <Card style={{ marginTop: 16 }}><SectionHeading title="Variáveis para usar nos modelos" />
        <p className="x-muted" style={{ marginBottom: 10 }}>Escreva a variável entre chaves duplas no texto do modelo. Ao gerar o documento, ela é trocada pelo dado do cadastro.</p>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: "6px 16px", fontSize: 13 }}>{VARIAVEIS.map(([k, d]) => <div key={k}><code>{`{{${k}}}`}</code> <span className="x-muted">{d}</span></div>)}</div>
      </Card></>}
    {gerar !== null && <GerarDocumento modeloId={gerar || undefined} onFechar={() => setGerar(null)} />}
  </div>
}

/* ================================================================== */
/* FINANCEIRO                                                           */

export function Financeiro() {
  const [aba, setAba] = useState("Lançamentos")
  const { usuarioId } = useEscritorio()
  const [recarga, setRecarga] = useState(0)
  const lanc = useConsulta<Linha[]>(() => db.from("lancamentos").select("tipo, status, valor, valor_pago, vencimento, pago_em").limit(5000), [recarga])
  const k = useMemo(() => {
    const ls = lanc.dados ?? []
    const mes = hojeISO().slice(0, 7)
    const soma = (f: (l: Linha) => boolean) => ls.filter(f).reduce((s, l) => s + Number(l.valor_pago ?? l.valor ?? 0), 0)
    return {
      recebido: soma((l) => l.tipo === "receita" && l.status === "pago" && String(l.pago_em ?? "").startsWith(mes)),
      aReceber: soma((l) => l.tipo === "receita" && l.status === "pendente"),
      atrasado: soma((l) => l.tipo === "receita" && l.status === "atrasado"),
      despesas: soma((l) => l.tipo === "despesa" && String(l.vencimento ?? "").startsWith(mes) && l.status !== "cancelado"),
    }
  }, [lanc.dados])
  return <div className="page">
    <PageTitle title="Financeiro" subtitle="Honorários, cobranças, despesas e horas trabalhadas" />
    <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
      <Card className="kpi-card"><span>Recebido no mês</span><strong>{moedaCurta(k.recebido)}</strong><small>Receitas pagas</small></Card>
      <Card className="kpi-card"><span>A receber</span><strong>{moedaCurta(k.aReceber)}</strong><small>Em aberto, no prazo</small></Card>
      <Card className="kpi-card"><span>Em atraso</span><strong>{moedaCurta(k.atrasado)}</strong><small>Receitas vencidas</small></Card>
      <Card className="kpi-card"><span>Despesas do mês</span><strong>{moedaCurta(k.despesas)}</strong><small>Saídas com vencimento no mês</small></Card>
    </div>
    <Tabs items={["Lançamentos", "Contratos de honorários", "Timesheet", "Régua de cobrança"]} active={aba} onChange={setAba} />
    {aba === "Lançamentos" && <PaginaLista embutido titulo="Lançamentos" tabela="lancamentos" select="*, cliente:clientes(nome)" ordem={{ coluna: "vencimento", asc: true }} nomeItem="lançamento" chaveRecarga={recarga}
      extrasGravar={(v) => ({ criado_por: usuarioId, valor_pago: v.status === "pago" ? v.valor : null, pago_em: v.status === "pago" ? (v.pago_em ?? hojeISO()) : v.pago_em })}
      vazio={{ titulo: "Nenhum lançamento", texto: "Registre honorários a receber, despesas e custas. Lançamentos vencidos viram “em atraso” sozinhos todos os dias." }}
      filtrosRapidos={[{ rotulo: "Todos", teste: () => true }, { rotulo: "Receitas", teste: (l) => l.tipo === "receita" }, { rotulo: "Despesas", teste: (l) => l.tipo === "despesa" }, { rotulo: "Em atraso", teste: (l) => l.status === "atrasado" }, { rotulo: "Pendentes", teste: (l) => l.status === "pendente" }]}
      colunas={[...colunasLancamento, { rotulo: "", render: (l) => l.status === "pendente" || l.status === "atrasado" ? <Button variant="ghost" onClick={async (e) => { e.stopPropagation(); const { error } = await db.from("lancamentos").update({ status: "pago", pago_em: hojeISO(), valor_pago: l.valor }).eq("id", l.id); aviso(error ? mensagemErro(error) : "Pagamento registrado"); setRecarga((r) => r + 1) }}>Marcar pago</Button> : null }]}
      campos={camposLancamento} />}
    {aba === "Contratos de honorários" && <PaginaLista embutido titulo="Contratos de honorários" tabela="contratos_honorarios" select="*, cliente:clientes(nome)" nomeItem="contrato"
      vazio={{ titulo: "Nenhum contrato de honorários", texto: "Registre como cada cliente paga: valor fixo, parcelas, mensalidade, êxito ou por hora." }}
      colunas={[{ rotulo: "Cliente", render: (l) => l.cliente?.nome ?? "—", busca: (l) => `${l.cliente?.nome} ${l.descricao}` }, { rotulo: "Descrição", render: (l) => l.descricao }, { rotulo: "Tipo", render: (l) => <Badge tone="info">{l.tipo}</Badge> }, { rotulo: "Valor", render: (l) => l.valor_fixo ? moeda(l.valor_fixo) : l.valor_mensal ? `${moeda(l.valor_mensal)}/mês` : l.percentual_exito ? `${l.percentual_exito}% do êxito` : l.valor_hora ? `${moeda(l.valor_hora)}/h` : "—" }, { rotulo: "Situação", render: (l) => l.status }]}
      campos={[
        { chave: "cliente_id", rotulo: "Cliente", tipo: "ref", ref: "clientes", obrigatorio: true }, { chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos" },
        { chave: "descricao", rotulo: "Descrição", obrigatorio: true, largo: true },
        { chave: "tipo", rotulo: "Forma", tipo: "lista", obrigatorio: true, opcoes: [["fixo", "Valor fixo"], ["mensal", "Mensalidade"], ["exito", "Êxito"], ["hora", "Por hora"], ["misto", "Misto"]] },
        { chave: "status", rotulo: "Situação", tipo: "lista", opcoes: [["ativo", "Ativo"], ["rascunho", "Rascunho"], ["encerrado", "Encerrado"], ["cancelado", "Cancelado"]], padrao: "ativo" },
        { chave: "valor_fixo", rotulo: "Valor fixo", tipo: "moeda" }, { chave: "parcelas", rotulo: "Parcelas", tipo: "numero" },
        { chave: "valor_mensal", rotulo: "Mensalidade", tipo: "moeda" }, { chave: "dia_vencimento", rotulo: "Dia de vencimento (1 a 28)", tipo: "numero" },
        { chave: "percentual_exito", rotulo: "% de êxito", tipo: "numero" }, { chave: "valor_hora", rotulo: "Valor da hora", tipo: "moeda" },
        { chave: "inicio", rotulo: "Início", tipo: "data" }, { chave: "observacoes", rotulo: "Observações", tipo: "area" },
      ]} />}
    {aba === "Timesheet" && <PaginaLista embutido titulo="Horas trabalhadas" tabela="timesheet" select="*, processo:processos(numero_cnj), cliente:clientes(nome), usuario:usuarios(nome)" ordem={{ coluna: "inicio" }} nomeItem="registro de horas"
      extrasGravar={() => ({ usuario_id: usuarioId })}
      vazio={{ titulo: "Nenhuma hora registrada", texto: "Registre o tempo gasto em cada caso para cobrar por hora e medir a rentabilidade." }}
      colunas={[{ rotulo: "Data", render: (l) => dataHora(l.inicio) }, { rotulo: "Atividade", render: (l) => l.descricao }, { rotulo: "Vínculo", render: (l) => l.processo?.numero_cnj ?? l.cliente?.nome ?? "—" }, { rotulo: "Tempo", render: (l) => l.minutos != null ? `${Math.floor(l.minutos / 60)}h${String(l.minutos % 60).padStart(2, "0")}` : "—" }, { rotulo: "Quem", render: (l) => l.usuario?.nome ?? "—" }]}
      campos={[{ chave: "descricao", rotulo: "Atividade", obrigatorio: true, largo: true }, { chave: "inicio", rotulo: "Início", tipo: "datahora", obrigatorio: true }, { chave: "fim", rotulo: "Fim", tipo: "datahora", obrigatorio: true }, { chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos" }, { chave: "cliente_id", rotulo: "Cliente", tipo: "ref", ref: "clientes" }, { chave: "faturavel", rotulo: "Hora faturável", tipo: "sim_nao", padrao: true }, { chave: "valor_hora", rotulo: "Valor da hora", tipo: "moeda" }]} />}
    {aba === "Régua de cobrança" && <PaginaLista embutido titulo="Régua de cobrança" tabela="regua_cobranca" ordem={{ coluna: "dias_relativos", asc: true }} nomeItem="lembrete"
      vazio={{ titulo: "Nenhum lembrete", texto: "Defina quando o cliente recebe lembretes de pagamento." }}
      colunas={[{ rotulo: "Quando", render: (l) => l.dias_relativos < 0 ? `${-l.dias_relativos} dia(s) antes do vencimento` : l.dias_relativos === 0 ? "No dia do vencimento" : `${l.dias_relativos} dia(s) depois` }, { rotulo: "Canal", render: (l) => l.canal }, { rotulo: "Mensagem", render: (l) => String(l.mensagem).slice(0, 90) }, { rotulo: "Ativo", render: (l) => <Badge tone={l.ativo ? "success" : "neutral"}>{l.ativo ? "Sim" : "Não"}</Badge> }]}
      campos={[{ chave: "dias_relativos", rotulo: "Dias em relação ao vencimento (negativo = antes)", tipo: "numero", obrigatorio: true }, { chave: "canal", rotulo: "Canal", tipo: "lista", opcoes: [["whatsapp", "WhatsApp"], ["email", "E-mail"]], padrao: "whatsapp" }, { chave: "ativo", rotulo: "Ativo", tipo: "sim_nao", padrao: true }, { chave: "mensagem", rotulo: "Mensagem", tipo: "area", obrigatorio: true }]} />}
  </div>
}

/* ================================================================== */
/* VALORES JUDICIAIS                                                    */

export function ValoresJudiciais() {
  return <PaginaLista titulo="Valores judiciais" subtitulo="Condenações, depósitos, alvarás, RPVs e precatórios até o repasse ao cliente" tabela="valores_judiciais" select="*, processo:processos(numero_cnj), cliente:clientes(nome)" nomeItem="valor"
    vazio={{ titulo: "Nenhum valor judicial", texto: "Acompanhe cada valor do processo até o dinheiro chegar ao cliente. Os honorários e o líquido do cliente são calculados sozinhos." }}
    colunas={[
      { rotulo: "Processo", render: (l) => l.processo?.numero_cnj ?? "—", busca: (l) => `${l.processo?.numero_cnj} ${l.cliente?.nome}` },
      { rotulo: "Tipo", render: (l) => <Badge tone="info">{l.tipo}</Badge> },
      { rotulo: "Valor", render: (l) => moeda(l.valor) },
      { rotulo: "Honorários", render: (l) => l.honorarios_valor != null ? moeda(l.honorarios_valor) : "—" },
      { rotulo: "Líquido do cliente", render: (l) => l.valor_liquido_cliente != null ? <strong>{moeda(l.valor_liquido_cliente)}</strong> : "—" },
      { rotulo: "Etapa", render: (l) => l.etapa ?? "—" },
    ]}
    campos={[
      { chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos", obrigatorio: true }, { chave: "cliente_id", rotulo: "Cliente", tipo: "ref", ref: "clientes" },
      { chave: "tipo", rotulo: "Tipo", tipo: "lista", obrigatorio: true, opcoes: [["condenacao", "Condenação"], ["deposito_judicial", "Depósito judicial"], ["alvara", "Alvará"], ["rpv", "RPV"], ["precatorio", "Precatório"], ["acordo", "Acordo"]] },
      { chave: "etapa", rotulo: "Etapa", tipo: "lista", opcoes: [["condenacao", "Condenação"], ["deposito", "Depositado"], ["alvara_expedido", "Alvará expedido"], ["levantado", "Levantado"], ["repassado", "Repassado ao cliente"]] },
      { chave: "valor", rotulo: "Valor bruto", tipo: "moeda", obrigatorio: true }, { chave: "percentual_honorarios", rotulo: "% de honorários", tipo: "numero" },
      { chave: "custas_descontadas", rotulo: "Custas a descontar", tipo: "moeda" }, { chave: "ente_devedor", rotulo: "Devedor (ex.: INSS, União)" },
      { chave: "previsao_pagamento", rotulo: "Previsão de pagamento", tipo: "data" }, { chave: "data_levantamento", rotulo: "Data do levantamento", tipo: "data" },
      { chave: "repassado_em", rotulo: "Repassado ao cliente em", tipo: "data" }, { chave: "observacoes", rotulo: "Observações", tipo: "area" },
    ]} />
}

/* ================================================================== */
/* CÁLCULOS                                                             */

export function Calculos() {
  const { escritorioId } = useEscritorio()
  const [inicio, setInicio] = useState(hojeISO())
  const [dias, setDias] = useState("15")
  const [contagem, setContagem] = useState("uteis")
  const [uf, setUf] = useState("")
  const [dobro, setDobro] = useState(false)
  const [resultado, setResultado] = useState<{ fim: string; pulados: Linha[] } | null>(null)
  const [erro, setErro] = useState("")
  const calcular = async () => {
    setErro("")
    const { data: fim, error } = await db.rpc("calcular_prazo", { p_inicio: inicio, p_dias: Number(dias), p_contagem: contagem, p_uf: uf || null, p_escritorio_id: escritorioId, p_dobro: dobro })
    if (error) { setErro(mensagemErro(error)); return }
    const { data: pulados } = await db.rpc("dias_nao_uteis", { p_de: inicio, p_ate: fim, p_uf: uf || null })
    setResultado({ fim: String(fim), pulados: (pulados as Linha[] | null) ?? [] })
  }
  // Atualização simples: juros + multa + correção informada pelo usuário
  const [valor, setValor] = useState("")
  const [jurosMes, setJurosMes] = useState("1")
  const [meses, setMeses] = useState("12")
  const [correcao, setCorrecao] = useState("0")
  const [multa, setMulta] = useState("0")
  const n = (s: string) => Number(String(s).replace(/\./g, "").replace(",", ".")) || 0
  const corrigido = n(valor) * (1 + n(correcao) / 100)
  const juros = corrigido * (n(jurosMes) / 100) * n(meses)
  const comMulta = (corrigido + juros) * (n(multa) / 100)
  return <div className="page">
    <PageTitle title="Cálculos" subtitle="Ferramentas de cálculo do dia a dia" />
    <div className="two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      <Card><SectionHeading title="Calculadora de prazo processual" />
        <div className="form-grid">
          <Input label="Data da intimação/publicação" type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} />
          <Input label="Dias" inputMode="numeric" value={dias} onChange={(e) => setDias(e.target.value)} />
          <Select label="Contagem" value={contagem} onChange={setContagem}><option value="uteis">Dias úteis (CPC)</option><option value="corridos">Dias corridos</option></Select>
          <Select label="UF (feriados estaduais)" value={uf} onChange={setUf}><option value="">Só feriados nacionais</option>{rotulos.ufs.map(([u]) => <option key={u} value={u}>{u}</option>)}</Select>
          <label className="check-label" style={{ gridColumn: "1 / -1" }}><input type="checkbox" checked={dobro} onChange={(e) => setDobro(e.target.checked)} /> Prazo em dobro</label>
        </div>
        <Button variant="primary" icon={<Calculator size={16} />} onClick={calcular} style={{ marginTop: 14 }}>Calcular vencimento</Button>
        {erro && <p className="auth-erro">{erro}</p>}
        {resultado && <div style={{ marginTop: 16 }}><small className="x-muted">Vencimento</small><h2 style={{ font: "600 26px Fraunces, serif"}}>{data(resultado.fim)}</h2>
          {resultado.pulados.length > 0 && <><p className="x-muted" style={{ marginTop: 8 }}>Dias não contados no período:</p><ul style={{ marginTop: 6, paddingLeft: 18, maxHeight: 180, overflow: "auto" }}>{resultado.pulados.map((p, i) => <li key={i}>{data(p.dia ?? p.data)} · {p.motivo ?? p.descricao ?? ""}</li>)}</ul></>}
        </div>}
      </Card>
      <Card><SectionHeading title="Atualização de valor" />
        <div className="form-grid">
          <Input label="Valor original (R$)" inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="0,00" />
          <Input label="Correção monetária no período (%)" inputMode="decimal" value={correcao} onChange={(e) => setCorrecao(e.target.value)} />
          <Input label="Juros ao mês (%)" inputMode="decimal" value={jurosMes} onChange={(e) => setJurosMes(e.target.value)} />
          <Input label="Meses" inputMode="numeric" value={meses} onChange={(e) => setMeses(e.target.value)} />
          <Input label="Multa (%)" inputMode="decimal" value={multa} onChange={(e) => setMulta(e.target.value)} />
        </div>
        <Table headers={["Item", "Valor"]} rows={[["Valor corrigido", moeda(corrigido)], ["Juros simples", moeda(juros)], ["Multa", moeda(comMulta)], [<strong key="t">Total</strong>, <strong key="v">{moeda(corrigido + juros + comMulta)}</strong>]]} />
        <p className="x-muted" style={{ fontSize: 12, marginTop: 8 }}>Informe o percentual de correção do índice aplicável (IPCA-E, INPC, SELIC). A busca automática dos índices está em ativação.</p>
      </Card>
    </div>
  </div>
}

/* ================================================================== */
/* RELATÓRIOS                                                           */

export function Relatorios({ navigate }: { navigate: (r: string) => void }) {
  const r = useConsulta<Linha>(async () => {
    const [proc, prazos, lanc, cli] = await Promise.all([
      db.from("processos").select("area, status, resultado, created_at").limit(10000),
      db.from("prazos").select("status, data_fim, concluido_em").limit(10000),
      db.from("lancamentos").select("tipo, status, valor, valor_pago, pago_em, vencimento").limit(10000),
      db.from("clientes").select("origem, created_at").limit(10000),
    ])
    return { data: { proc: proc.data ?? [], prazos: prazos.data ?? [], lanc: lanc.data ?? [], cli: cli.data ?? [] }, error: proc.error ?? prazos.error ?? lanc.error ?? cli.error }
  }, [])
  if (r.carregando) return <div className="page"><Carregando /></div>
  const d = r.dados ?? { proc: [], prazos: [], lanc: [], cli: [] }
  const agrupar = (ls: Linha[], chave: string) => Object.entries(ls.reduce((a: Record<string, number>, l) => { const k = l[chave] || "Não informado"; a[k] = (a[k] ?? 0) + 1; return a }, {})).sort((a, b) => b[1] - a[1])
  const concluidos = d.prazos.filter((p: Linha) => p.status === "concluido")
  const noPrazo = concluidos.filter((p: Linha) => p.concluido_em && p.data_fim && String(p.concluido_em).slice(0, 10) <= p.data_fim).length
  const receita = d.lanc.filter((l: Linha) => l.tipo === "receita" && l.status === "pago").reduce((s: number, l: Linha) => s + Number(l.valor_pago ?? l.valor), 0)
  const despesa = d.lanc.filter((l: Linha) => l.tipo === "despesa" && l.status === "pago").reduce((s: number, l: Linha) => s + Number(l.valor_pago ?? l.valor), 0)
  const Barras = ({ itens }: { itens: [string, number][] }) => { const max = Math.max(1, ...itens.map((i) => i[1])); return itens.length === 0 ? <p className="x-muted">Sem dados ainda.</p> : <div style={{ display: "grid", gap: 10 }}>{itens.slice(0, 8).map(([k, v]) => <div key={k}><div style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}><span>{k}</span><strong>{v}</strong></div><div className="progress"><span style={{ width: `${(v / max) * 100}%` }} /></div></div>)}</div> }
  return <div className="page">
    <PageTitle title="Relatórios e BI" subtitle="Indicadores calculados com os dados reais do escritório" />
    <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(4,1fr)" }}>
      <Card className="kpi-card"><span>Processos</span><strong>{d.proc.length}</strong><small>{d.proc.filter((p: Linha) => p.status === "ativo").length} ativos</small></Card>
      <Card className="kpi-card"><span>Clientes</span><strong>{d.cli.length}</strong><small>Cadastrados</small></Card>
      <Card className="kpi-card"><span>Prazos cumpridos no prazo</span><strong>{concluidos.length ? `${Math.round((noPrazo / concluidos.length) * 100)}%` : "—"}</strong><small>{concluidos.length} concluído(s)</small></Card>
      <Card className="kpi-card"><span>Resultado (recebido − pago)</span><strong>{moedaCurta(receita - despesa)}</strong><small>{moeda(receita)} recebidos</small></Card>
    </div>
    <ComRecurso recurso="bi" navigate={navigate}><div className="report-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
      <Card><SectionHeading title="Processos por área" /><Barras itens={agrupar(d.proc, "area")} /></Card>
      <Card><SectionHeading title="Processos por situação" /><Barras itens={agrupar(d.proc, "status")} /></Card>
      <Card><SectionHeading title="Resultados obtidos" /><Barras itens={agrupar(d.proc.filter((p: Linha) => p.resultado), "resultado")} /></Card>
      <Card><SectionHeading title="Origem dos clientes" /><Barras itens={agrupar(d.cli, "origem")} /></Card>
    </div></ComRecurso>
  </div>
}

/* ================================================================== */
/* JURÍDICO EMPRESARIAL, CONHECIMENTO, AUDIÊNCIAS, DILIGÊNCIAS          */

export function Empresarial({ navigate }: { navigate: (r: string) => void }) {
  return <PaginaLista titulo="Jurídico Empresarial" subtitulo="Casos consultivos e administrativos: contratos, pareceres, societário e compliance" tabela="processos" select="*, cliente:clientes(nome)" filtro={(q) => q.in("tipo", ["consultivo", "administrativo"])} nomeItem="caso"
    aoNovo={() => navigate("novo-processo")} aoAbrir={(l) => navigate(`processo/${l.id}`)}
    vazio={{ titulo: "Nenhum caso consultivo", texto: "Cadastre um processo do tipo “Consultivo” ou “Administrativo” para acompanhar demandas empresariais aqui." }}
    colunas={[{ rotulo: "Caso", render: (l) => l.titulo ?? l.numero_cnj ?? "—", busca: (l) => `${l.titulo} ${l.cliente?.nome}` }, { rotulo: "Cliente", render: (l) => l.cliente?.nome ?? "—" }, { rotulo: "Tipo", render: (l) => l.tipo }, { rotulo: "Área", render: (l) => l.area ?? "—" }, { rotulo: "Situação", render: (l) => l.status }]} campos={[]} />
}

export function Conhecimento() {
  const [aba, setAba] = useState("Teses")
  const { usuarioId } = useEscritorio()
  return <div className="page">
    <PageTitle title="Conhecimento" subtitle="Banco de teses e jurisprudências do escritório" />
    <Tabs items={["Teses", "Jurisprudências"]} active={aba} onChange={setAba} />
    {aba === "Teses" && <PaginaLista embutido titulo="Teses" tabela="teses" nomeItem="tese" extrasGravar={() => ({ autor_id: usuarioId })}
      vazio={{ titulo: "Nenhuma tese cadastrada", texto: "Guarde as teses que o escritório usa e veja em quais processos funcionaram." }}
      colunas={[{ rotulo: "Tese", render: (l) => l.titulo, busca: (l) => `${l.titulo} ${l.descricao ?? ""}` }, { rotulo: "Área", render: (l) => l.area ?? "—" }, { rotulo: "Fundamento", render: (l) => l.fundamento ?? "—" }]}
      campos={[{ chave: "titulo", rotulo: "Tese", obrigatorio: true, largo: true }, { chave: "area", rotulo: "Área", tipo: "lista", opcoes: rotulos.areas }, { chave: "fundamento", rotulo: "Fundamento legal" }, { chave: "descricao", rotulo: "Argumentação", tipo: "area" }]} />}
    {aba === "Jurisprudências" && <PaginaLista embutido titulo="Jurisprudências" tabela="jurisprudencias" nomeItem="jurisprudência" extrasGravar={() => ({ salva_por: usuarioId })}
      vazio={{ titulo: "Nenhuma jurisprudência salva", texto: "Salve julgados úteis com a ementa para encontrar rápido na hora de peticionar." }}
      colunas={[{ rotulo: "Tribunal", render: (l) => l.tribunal }, { rotulo: "Referência", render: (l) => l.referencia }, { rotulo: "Ementa", render: (l) => String(l.ementa).slice(0, 120), busca: (l) => l.ementa }]}
      campos={[{ chave: "tribunal", rotulo: "Tribunal", obrigatorio: true }, { chave: "referencia", rotulo: "Referência (ex.: REsp 1.234.567/SP)", obrigatorio: true }, { chave: "link", rotulo: "Link" }, { chave: "ementa", rotulo: "Ementa", tipo: "area", obrigatorio: true }]} />}
  </div>
}

export function Audiencias({ navigate }: { navigate: (r: string) => void }) {
  return <PaginaLista titulo="Audiências" subtitulo="Audiências marcadas, preparação e resultado" tabela="audiencias" select="*, processo:processos(id, numero_cnj, titulo)" ordem={{ coluna: "data_hora", asc: true }} nomeItem="audiência"
    vazio={{ titulo: "Nenhuma audiência marcada", texto: "Cadastre as audiências para receber lembretes e registrar o resultado." }}
    filtrosRapidos={[{ rotulo: "Agendadas", teste: (l) => l.status === "agendada" }, { rotulo: "Realizadas", teste: (l) => l.status === "realizada" }, { rotulo: "Todas", teste: () => true }]}
    colunas={[{ rotulo: "Data", render: (l) => dataHora(l.data_hora) }, { rotulo: "Tipo", render: (l) => l.tipo }, { rotulo: "Processo", render: (l) => l.processo?.numero_cnj ?? l.processo?.titulo ?? "—", busca: (l) => l.processo?.numero_cnj ?? "" }, { rotulo: "Modalidade", render: (l) => <Badge tone="info">{l.modalidade ?? "—"}</Badge> }, { rotulo: "Local / link", render: (l) => l.local ?? l.link ?? "—" }, { rotulo: "Situação", render: (l) => <Badge tone={l.status === "agendada" ? "gold" : l.status === "realizada" ? "success" : "neutral"}>{l.status}</Badge> }]}
    acoes={<Button onClick={() => navigate("agenda")}>Ver agenda</Button>}
    campos={[
      { chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos", obrigatorio: true },
      { chave: "tipo", rotulo: "Tipo", tipo: "lista", obrigatorio: true, opcoes: [["Conciliação", "Conciliação"], ["Instrução e julgamento", "Instrução e julgamento"], ["Una", "Una"], ["Justificação", "Justificação"], ["Sessão de julgamento", "Sessão de julgamento"], ["Outra", "Outra"]] },
      { chave: "data_hora", rotulo: "Data e hora", tipo: "datahora", obrigatorio: true },
      { chave: "modalidade", rotulo: "Modalidade", tipo: "lista", opcoes: [["presencial", "Presencial"], ["virtual", "Virtual"], ["hibrida", "Híbrida"]], padrao: "presencial" },
      { chave: "local", rotulo: "Local" }, { chave: "link", rotulo: "Link da sala virtual" },
      { chave: "status", rotulo: "Situação", tipo: "lista", opcoes: [["agendada", "Agendada"], ["realizada", "Realizada"], ["redesignada", "Redesignada"], ["cancelada", "Cancelada"]], padrao: "agendada" },
      { chave: "resultado", rotulo: "Resultado" }, { chave: "ata", rotulo: "Ata / anotações", tipo: "area" },
    ]} />
}

export function Diligencias() {
  const [aba, setAba] = useState("Diligências")
  return <div className="page">
    <PageTitle title="Diligências" subtitle="Atos em outras comarcas e a rede de correspondentes" />
    <Tabs items={["Diligências", "Correspondentes"]} active={aba} onChange={setAba} />
    {aba === "Diligências" && <PaginaLista embutido titulo="Diligências" tabela="diligencias" select="*, processo:processos(numero_cnj), correspondente:correspondentes(nome)" ordem={{ coluna: "data_hora", asc: true }} nomeItem="diligência"
      vazio={{ titulo: "Nenhuma diligência", texto: "Registre audiências, cópias e protocolos em outras cidades e quem vai fazer." }}
      colunas={[{ rotulo: "Data", render: (l) => dataHora(l.data_hora) }, { rotulo: "Tipo", render: (l) => l.tipo }, { rotulo: "Comarca", render: (l) => `${l.comarca}${l.uf ? "/" + l.uf : ""}` }, { rotulo: "Correspondente", render: (l) => l.correspondente?.nome ?? "—" }, { rotulo: "Valor", render: (l) => l.valor != null ? moeda(l.valor) : "—" }, { rotulo: "Situação", render: (l) => <Badge tone="info">{l.status}</Badge> }]}
      campos={[
        { chave: "tipo", rotulo: "Tipo", tipo: "lista", obrigatorio: true, opcoes: [["Audiência", "Audiência"], ["Protocolo", "Protocolo"], ["Cópias", "Cópias"], ["Despacho com juiz", "Despacho com juiz"], ["Outro", "Outro"]] },
        { chave: "comarca", rotulo: "Comarca", obrigatorio: true }, { chave: "uf", rotulo: "UF", tipo: "lista", opcoes: rotulos.ufs },
        { chave: "data_hora", rotulo: "Data e hora", tipo: "datahora" }, { chave: "processo_id", rotulo: "Processo", tipo: "ref", ref: "processos" },
        { chave: "correspondente_id", rotulo: "Correspondente", tipo: "ref", ref: "correspondentes" }, { chave: "valor", rotulo: "Valor combinado", tipo: "moeda" },
        { chave: "status", rotulo: "Situação", tipo: "lista", opcoes: [["ofertada", "Ofertada"], ["aceita", "Aceita"], ["em_execucao", "Em execução"], ["concluida", "Concluída"], ["cancelada", "Cancelada"]], padrao: "ofertada" },
        { chave: "reembolsavel", rotulo: "Reembolsável pelo cliente", tipo: "sim_nao" }, { chave: "instrucoes", rotulo: "Instruções", tipo: "area" },
      ]} />}
    {aba === "Correspondentes" && <PaginaLista embutido titulo="Correspondentes" tabela="correspondentes" ordem={{ coluna: "nome", asc: true }} nomeItem="correspondente"
      vazio={{ titulo: "Nenhum correspondente", texto: "Cadastre advogados parceiros em outras cidades." }}
      colunas={[{ rotulo: "Nome", render: (l) => l.nome }, { rotulo: "OAB", render: (l) => l.oab ?? "—" }, { rotulo: "Contato", render: (l) => l.telefone ?? l.email ?? "—" }, { rotulo: "Diligências", render: (l) => l.diligencias_concluidas ?? 0 }]}
      campos={[{ chave: "nome", rotulo: "Nome", obrigatorio: true }, { chave: "oab", rotulo: "OAB" }, { chave: "email", rotulo: "E-mail", tipo: "email" }, { chave: "telefone", rotulo: "WhatsApp", tipo: "telefone" }, { chave: "favorito", rotulo: "Favorito", tipo: "sim_nao" }]} />}
  </div>
}
