import { useState } from "react"
import { BookOpen, ChevronRight, Mail } from "lucide-react"
import { Card, PageTitle, SectionHeading } from "../components/ui"

export function AppearanceTab({ theme, setTheme }: { theme: string; setTheme: (t: string) => void }) {
  return <Card><SectionHeading title="Aparência" /><div className="x-themes">{[["claro", "Claro", "Fundo marfim e cartões brancos"], ["escuro", "Escuro", "Navy profundo, ideal à noite"], ["contraste", "Alto contraste", "Mais legibilidade e bordas fortes"]].map(([k, t, d]) => <button key={k} className={theme === k ? "active" : ""} onClick={() => setTheme(k)}><div className={`x-theme-preview ${k}`}><i /><i /><i /></div><strong>{t}</strong><span>{d}</span></button>)}</div><p className="x-muted x-mt">Atalho: pressione <kbd>T</kbd> em qualquer tela para alternar entre claro e escuro.</p></Card>
}

export function ShortcutsContent() {
  return <div className="x-shortcuts modal-body">{[["Ctrl / ⌘ + K", "Buscar processos, clientes e documentos"], ["N", "Criar novo item"], ["T", "Alternar tema claro/escuro"], ["?", "Ver estes atalhos"], ["Esc", "Fechar janelas"]].map(([k, d]) => <div key={k}><kbd>{k}</kbd><span>{d}</span></div>)}</div>
}

const topicos: [string, [string, string][]][] = [
  ["Primeiros passos", [
    ["Como configuro o escritório?", "Vá em Configurações → Escritório e preencha nome, CNPJ, cidade e UF. A UF é usada no cálculo de prazos (feriados estaduais)."],
    ["Como convido minha equipe?", "Em Equipe, informe nome, e-mail e perfil. A pessoa recebe um e-mail para criar a senha. Sócios podem mudar o perfil ou desativar membros."],
    ["O que cada perfil pode fazer?", "Sócio: tudo. Advogado: processos, clientes, prazos e documentos. Estagiário: igual ao advogado, sem financeiro e sem processos sigilosos. Financeiro: lançamentos e cobranças."],
  ]],
  ["Processos e prazos", [
    ["Como cadastro um processo?", "Em Processos → Novo processo. Informe o número CNJ, o cliente e a parte contrária. O sistema verifica conflito de interesses com os nomes já cadastrados."],
    ["Como o prazo é calculado?", "Ao cadastrar um prazo, informe a data da intimação e a quantidade de dias. O DireitoGest conta só dias úteis, pula feriados nacionais, estaduais e o recesso forense (20/12 a 20/01), e cria um prazo interno 2 dias úteis antes."],
    ["O que é processo sigiloso?", "Marque “Processo sigiloso” no cadastro. Só quem está vinculado ao processo e os sócios conseguem vê-lo."],
  ]],
  ["Financeiro", [
    ["Como registro honorários?", "Em Financeiro → Lançamentos, crie uma receita com valor e vencimento. Quando o cliente pagar, clique em “Marcar pago”. Lançamentos vencidos viram “em atraso” sozinhos."],
    ["Como conto as horas trabalhadas?", "Clique no cronômetro no topo da tela para iniciar e de novo para parar. O tempo vai para Financeiro → Timesheet."],
  ]],
  ["Segurança", [
    ["Meus dados estão seguros?", "Cada escritório só vê os próprios dados, os acessos ficam registrados em Segurança e LGPD e os dados ficam em servidores no Brasil."],
  ]],
]

export function Ajuda() {
  const [aberto, setAberto] = useState<string | null>(null)
  return <div className="page">
    <PageTitle title="Central de Ajuda" subtitle="Respostas rápidas sobre o uso do DireitoGest" />
    <div style={{ display: "grid", gap: 16 }}>{topicos.map(([titulo, perguntas]) => <Card key={titulo}><SectionHeading title={titulo} />
      {perguntas.map(([p, r]) => <div key={p} style={{ borderTop: "1px solid var(--border)", padding: "12px 0" }}>
        <button onClick={() => setAberto(aberto === p ? null : p)} style={{ display: "flex", alignItems: "center", gap: 8, width: "100%", border: 0, background: "transparent", textAlign: "left", fontWeight: 600 }}><BookOpen size={16} />{p}<ChevronRight size={16} style={{ marginLeft: "auto", transform: aberto === p ? "rotate(90deg)" : undefined }} /></button>
        {aberto === p && <p className="x-muted" style={{ marginTop: 8 }}>{r}</p>}
      </div>)}
    </Card>)}
      <Card><SectionHeading title="Ainda precisa de ajuda?" /><p className="x-muted"><Mail size={15} style={{ verticalAlign: "middle" }} /> Fale com o suporte da Growthfy Tech pelo e-mail do seu cadastro.</p></Card>
    </div>
  </div>
}
