import { useEffect, useRef, useState } from "react"
import {
  ArrowRight, BadgeCheck, CalendarClock, CircleDollarSign, FileSignature, Gavel, Handshake, Layers, LifeBuoy,
  RotateCcw, Scale, ShieldCheck, Timer, Undo2, Users, WalletCards,
} from "lucide-react"
import { LINKS, Rv } from "./Secoes"

const reduzido = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })

/** Palavra que troca sozinha no título do topo. */
export function PalavraGiratoria({ palavras }: { palavras: string[] }) {
  const [i, setI] = useState(0)
  useEffect(() => {
    if (reduzido()) return
    const t = setInterval(() => setI((x) => (x + 1) % palavras.length), 2400)
    return () => clearInterval(t)
  }, [palavras.length])
  return <span className="lp-rot" aria-live="off">
    <span className="lp-rot-sizer" aria-hidden="true">{palavras.reduce((a, b) => (b.length > a.length ? b : a))}</span>
    <em key={palavras[i]} className="lp-rot-word">{palavras[i]}.</em>
  </span>
}

/** Número que sobe até o valor quando aparece na tela. */
function Contador({ valor, formato = (n: number) => Math.round(n).toLocaleString("pt-BR") }: { valor: number; formato?: (n: number) => string }) {
  const [v, setV] = useState(valor)
  const ant = useRef(valor)
  useEffect(() => {
    if (reduzido()) { setV(valor); ant.current = valor; return }
    const de = ant.current, ini = performance.now(), dur = 600
    let raf = 0
    const passo = (t: number) => {
      const p = Math.min(1, (t - ini) / dur), e = 1 - Math.pow(1 - p, 3)
      setV(de + (valor - de) * e)
      if (p < 1) raf = requestAnimationFrame(passo); else ant.current = valor
    }
    raf = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(raf)
  }, [valor])
  return <>{formato(v)}</>
}

/* ------------------------------------------------------------------ */

const RISCOS = [
  { I: Gavel, t: "O direito do cliente se perde", p: "Recurso fora do prazo não é conhecido. Contestação atrasada pode levar à revelia. Um dia de atraso pode encerrar a discussão de anos." },
  { I: Scale, t: "O cliente pode cobrar de você", p: "A perda de um prazo pode virar pedido de indenização por perda de uma chance, com o seu nome no polo passivo." },
  { I: ShieldCheck, t: "A OAB também olha", p: "O Estatuto da Advocacia (Lei 8.906/94, art. 34, IX) trata como infração prejudicar, por culpa grave, interesse confiado ao advogado." },
]

export function CustoPrazo() {
  return <section className="lp-sec lp-risk" aria-labelledby="lp-risco">
    <div className="lp-wrap">
      <Rv className="lp-head center">
        <span className="lp-eyebrow">A pergunta que importa</span>
        <h2 className="lp-h2" id="lp-risco">Quanto custa <em className="lp-risk-em">um</em> prazo perdido?</h2>
        <p className="lp-lead">Não é o software que é caro. É o erro que ele evita. Na advocacia, um único descuido pode custar mais do que anos de assinatura.</p>
      </Rv>
      <div className="lp-risk-grid">
        {RISCOS.map(({ I, t, p }, k) => <Rv key={t} d={k * 100} className="lp-risk-card"><span className="ic"><I size={22} /></span><h3>{t}</h3><p>{p}</p></Rv>)}
      </div>
      <Rv className="lp-risk-vs">
        <div><small>Contra tudo isso</small><strong><Contador valor={3.23} formato={(n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })} /></strong><span>por dia, no plano Start para até 3 pessoas</span></div>
        <p>Menos que um café para ter cada prazo contado em dias úteis, com recesso, feriados, prazo interno de segurança e um responsável definido.</p>
        <a className="lp-btn lp-btn-gold" href={LINKS.cadastro}>Proteger meus prazos agora <ArrowRight size={17} /></a>
      </Rv>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

const MOTIVOS = [
  { I: Layers, t: "Substitui cinco ferramentas", p: "Agenda, planilha de prazos, pasta de documentos, controle de honorários e grupo de mensagens viram um sistema só." },
  { I: CalendarClock, t: "Prazo que não depende de memória", p: "Contagem em dias úteis, recesso forense, feriados e um prazo interno antes do fatal. Cada prazo com dono." },
  { I: FileSignature, t: "Procuração em segundos", p: "Modelos com os dados do cliente preenchidos sozinhos, assinatura eletrônica pelo celular e PDF ou Word na hora." },
  { I: WalletCards, t: "Honorário que não fica esquecido", p: "Parcelas, atrasos, despesas por processo e lembretes de cobrança. Você vê quanto vai entrar no mês." },
  { I: Handshake, t: "Cliente informado, telefone em paz", p: "Portal para o cliente acompanhar o próprio processo, sem precisar ligar para perguntar se tem novidade." },
  { I: Users, t: "Preço pela equipe, não por processo", p: "Você paga pela faixa de pessoas que usam. Pode ter quantos clientes conseguir atender." },
  { I: Undo2, t: "Sem amarras", p: "Sem taxa de ativação, sem fidelidade e com 7 dias grátis sem cartão. Fica porque vale, não porque é obrigado." },
  { I: LifeBuoy, t: "Fala com quem constrói", p: "Suporte direto com a equipe do DireitoGest e ajuda para importar a sua base atual de clientes e processos." },
]

export function Motivos() {
  return <section className="lp-sec lp-white" id="por-que" aria-labelledby="lp-mot">
    <div className="lp-wrap">
      <Rv className="lp-head">
        <span className="lp-eyebrow">Por que assinar</span>
        <h2 className="lp-h2" id="lp-mot">Oito motivos para o seu escritório não ficar mais um mês sem o DireitoGest.</h2>
      </Rv>
      <div className="lp-why">
        {MOTIVOS.map(({ I, t, p }, k) => <Rv key={t} d={(k % 4) * 70} className="lp-why-card">
          <span className="n">{String(k + 1).padStart(2, "0")}</span>
          <span className="ic"><I size={22} /></span>
          <h3>{t}</h3><p>{p}</p>
        </Rv>)}
      </div>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

function precoPlano(pessoas: number) {
  if (pessoas <= 3) return { nome: "Start até 3 pessoas", valor: 97 }
  if (pessoas <= 10) return { nome: "Start até 10 pessoas", valor: 197 }
  if (pessoas <= 30) return { nome: "Start até 30 pessoas", valor: 397 }
  return { nome: `Start com ${pessoas} pessoas`, valor: 397 + (pessoas - 30) * 20 }
}

function Faixa({ rotulo, valor, min, max, passo = 1, sufixo, onChange }: { rotulo: string; valor: number; min: number; max: number; passo?: number; sufixo: string; onChange: (n: number) => void }) {
  const pct = ((valor - min) / (max - min)) * 100
  return <label className="lp-range">
    <span className="top"><span>{rotulo}</span><b>{sufixo.replace("#", valor.toLocaleString("pt-BR"))}</b></span>
    <input type="range" min={min} max={max} step={passo} value={valor} onChange={(e) => onChange(Number(e.target.value))} style={{ "--p": `${pct}%` } as React.CSSProperties} />
  </label>
}

export function Calculadora() {
  const [pessoas, setPessoas] = useState(3)
  const [horas, setHoras] = useState(5)
  const [hora, setHora] = useState(150)
  const [poupa, setPoupa] = useState(25)
  const horasMes = pessoas * horas * 4.3 * (poupa / 100)
  const valorMes = horasMes * hora
  const plano = precoPlano(pessoas)
  const retorno = valorMes / plano.valor
  return <section className="lp-sec lp-dark" id="calculadora" aria-labelledby="lp-calc">
    <div className="lp-wrap lp-calc-grid">
      <Rv>
        <span className="lp-eyebrow">Faça a conta</span>
        <h2 className="lp-h2" id="lp-calc">Quanto o seu escritório perde por mês com tarefa que não é advocacia?</h2>
        <p className="lp-lead">Procurar documento, refazer procuração, conferir prazo na planilha, perguntar à equipe onde está o processo, cobrar honorário atrasado. Ajuste os números com a realidade do seu escritório.</p>
        <div className="lp-ranges">
          <Faixa rotulo="Pessoas na equipe" valor={pessoas} min={1} max={50} sufixo="#" onChange={setPessoas} />
          <Faixa rotulo="Horas por semana, por pessoa, em tarefas administrativas" valor={horas} min={1} max={20} sufixo="# h" onChange={setHoras} />
          <Faixa rotulo="Quanto vale uma hora de trabalho" valor={hora} min={50} max={600} passo={10} sufixo="R$ #" onChange={setHora} />
          <Faixa rotulo="Parte desse tempo que o sistema poupa" valor={poupa} min={10} max={70} passo={5} sufixo="#%" onChange={setPoupa} />
        </div>
      </Rv>
      <Rv d={120} className="lp-calc-out">
        <div className="big"><small>Tempo devolvido por mês</small><strong><Contador valor={horasMes} /> horas</strong></div>
        <div className="big gold"><small>Valor desse tempo</small><strong><Contador valor={valorMes} formato={brl} /></strong></div>
        <div className="row"><span>Plano sugerido ({plano.nome})</span><b>{brl(plano.valor)}/mês</b></div>
        <div className="row"><span>Retorno estimado</span><b className="ret">{retorno >= 1 ? <><Contador valor={retorno} formato={(n) => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} />x o valor do plano</> : "abaixo do valor do plano"}</b></div>
        <a className="lp-btn lp-btn-gold" href={LINKS.cadastro}>Recuperar esse tempo <ArrowRight size={17} /></a>
        <p className="obs">Estimativa feita com os números que você escolheu, considerando 4,3 semanas por mês. Não é promessa de resultado.</p>
      </Rv>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

export function Garantia() {
  const itens = [
    { I: Timer, t: "7 dias grátis", p: "Use tudo, com a sua equipe e os seus dados, sem informar cartão de crédito." },
    { I: RotateCcw, t: "7 dias para desistir", p: "Assinou e mudou de ideia? Na primeira contratação, peça em até 7 dias depois do pagamento e receba o valor integral de volta." },
    { I: CircleDollarSign, t: "Cancele quando quiser", p: "Sem fidelidade e sem multa. O acesso segue até o fim do período pago." },
    { I: BadgeCheck, t: "Seus dados são seus", p: "Depois de cancelar, eles ficam guardados por 90 dias para você voltar ou pedir a exportação." },
  ]
  return <section className="lp-sec" aria-labelledby="lp-gar">
    <div className="lp-wrap lp-gar">
      <Rv className="lp-seal" aria-hidden="true">
        <svg viewBox="0 0 200 200"><defs><path id="lp-seal-c" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" /></defs>
          <text><textPath href="#lp-seal-c">RISCO ZERO · TESTE SEM CARTÃO · SEM FIDELIDADE · </textPath></text></svg>
        <div><ShieldCheck size={44} /><b>Risco zero</b></div>
      </Rv>
      <div>
        <Rv>
          <span className="lp-eyebrow">Compromisso</span>
          <h2 className="lp-h2" id="lp-gar">Quem precisa provar alguma coisa somos nós.</h2>
          <p className="lp-lead">Você testa com calma e só paga se o DireitoGest fizer diferença na rotina do escritório.</p>
        </Rv>
        <div className="lp-gar-grid">{itens.map(({ I, t, p }, k) => <Rv key={t} d={k * 80} className="lp-gar-item"><I size={20} /><div><h3>{t}</h3><p>{p}</p></div></Rv>)}</div>
      </div>
    </div>
  </section>
}

/* ------------------------------------------------------------------ */

/** Barra fixa com o botão de teste no celular, depois que o topo sai da tela. */
export function BarraCta({ logado }: { logado: boolean }) {
  const [ver, setVer] = useState(false)
  useEffect(() => {
    const f = () => {
      const fim = document.querySelector(".lp-final")?.getBoundingClientRect().top ?? Infinity
      setVer(window.scrollY > 700 && fim > window.innerHeight)
    }
    f(); window.addEventListener("scroll", f, { passive: true })
    return () => window.removeEventListener("scroll", f)
  }, [])
  if (logado) return null
  return <div className={`lp-sticky ${ver ? "on" : ""}`} aria-hidden={!ver}>
    <div><b>7 dias grátis</b><small>Sem cartão de crédito</small></div>
    <a className="lp-btn lp-btn-gold lp-btn-sm" href={LINKS.cadastro} tabIndex={ver ? 0 : -1}>Começar agora <ArrowRight size={15} /></a>
  </div>
}
