/** Simulação ilustrativa de contagem de prazo em dias úteis (CPC, art. 219 e 220). */

const FERIADOS: Record<string, string> = {
  "2026-12-25": "Natal",
  "2027-01-01": "Confraternização Universal",
  "2027-02-08": "Carnaval",
  "2027-02-09": "Carnaval",
  "2027-03-25": "Quinta-feira Santa",
  "2027-03-26": "Sexta-feira da Paixão",
  "2027-04-21": "Tiradentes",
  "2027-05-01": "Dia do Trabalho",
}

export type TipoDia = "util" | "fds" | "feriado" | "recesso" | "inicio" | "interno" | "final"
export interface Dia { data: Date; tipo: TipoDia; motivo?: string; contagem?: number }

const chave = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
const emRecesso = (d: Date) => (d.getMonth() === 11 && d.getDate() >= 20) || (d.getMonth() === 0 && d.getDate() <= 20)

function classificar(d: Date): { util: boolean; tipo: TipoDia; motivo?: string } {
  const dow = d.getDay()
  if (dow === 0 || dow === 6) return { util: false, tipo: "fds", motivo: "Fim de semana" }
  if (emRecesso(d)) return { util: false, tipo: "recesso", motivo: "Recesso forense (20/12 a 20/01)" }
  const f = FERIADOS[chave(d)]
  if (f) return { util: false, tipo: "feriado", motivo: f }
  return { util: true, tipo: "util" }
}

export function simularPrazo(inicio: Date, diasUteis: number, antecedencia = 2) {
  const dias: Dia[] = [{ data: new Date(inicio), tipo: "inicio", motivo: "Intimação" }]
  const uteis: Dia[] = []
  const cursor = new Date(inicio)
  let n = 0
  while (n < diasUteis) {
    cursor.setDate(cursor.getDate() + 1)
    const c = classificar(cursor)
    const dia: Dia = { data: new Date(cursor), tipo: c.tipo, motivo: c.motivo }
    if (c.util) { n++; dia.contagem = n; uteis.push(dia) }
    dias.push(dia)
  }
  const final = uteis[uteis.length - 1]
  final.tipo = "final"
  const interno = uteis.length > antecedencia ? uteis[uteis.length - 1 - antecedencia] : uteis[0]
  if (interno !== final) interno.tipo = "interno"
  const pulados = dias.filter((d) => d.tipo === "fds" || d.tipo === "feriado" || d.tipo === "recesso").length
  return { dias, final: final.data, interno: interno.data, pulados }
}

export const fmt = (d: Date) => d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })
export const fmtSemana = (d: Date) => d.toLocaleDateString("pt-BR", { weekday: "long" })
