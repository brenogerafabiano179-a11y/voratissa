import { useEffect } from "react"
import "./landing.css"
import { BarraCta, Calculadora, CustoPrazo, Garantia, Motivos } from "./Venda"
import { Comparacao, CtaFinal, Dores, EmBreve, Faq, Financeiro, Fundadores, Header, Hero, Migracao, Planos, Plataforma, Prazos, Recursos, Rodape, Seguranca, UmDia } from "./Secoes"

export default function Landing({ logado }: { logado: boolean }) {
  useEffect(() => {
    document.title = "DireitoGest | Software de Gestão Jurídica para Advogados"
    document.documentElement.style.scrollBehavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView()
    return () => { document.documentElement.style.scrollBehavior = "" }
  }, [])
  return <div className="lp">
    <a href="#conteudo" className="lp-btn lp-btn-gold" style={{ position: "absolute", left: -9999, top: 8, zIndex: 60 }} onFocus={(e) => (e.currentTarget.style.left = "8px")} onBlur={(e) => (e.currentTarget.style.left = "-9999px")}>Pular para o conteúdo</a>
    <Header logado={logado} />
    <main id="conteudo">
      <Hero logado={logado} />
      <Dores />
      <CustoPrazo />
      <Plataforma />
      <Motivos />
      <Recursos />
      <Prazos />
      <UmDia />
      <Comparacao />
      <Calculadora />
      <Financeiro />
      <EmBreve />
      <Seguranca />
      <Migracao />
      <Planos />
      <Garantia />
      <Fundadores />
      <Faq />
      <CtaFinal logado={logado} />
    </main>
    <Rodape />
    <BarraCta logado={logado} />
  </div>
}
