import { useEffect } from "react"
import { ArrowLeft } from "lucide-react"
import { MarcaLogo } from "../components/Logo"
import { DOCUMENTOS, VERSAO_LEGIVEL, type Documento } from "./documentos"
import "./legal.css"

export default function PaginaLegal({ caminho }: { caminho: string }) {
  const doc: Documento = DOCUMENTOS[caminho] ?? DOCUMENTOS["/termos"]
  const outro = doc.slug === "termos" ? DOCUMENTOS["/privacidade"] : DOCUMENTOS["/termos"]
  useEffect(() => {
    document.title = `${doc.titulo} | DireitoGest`
    window.scrollTo(0, 0)
  }, [doc])
  return <div className="lg">
    <header className="lg-top">
      <div className="lg-wrap lg-top-in">
        <a href="/" className="lg-logo" aria-label="DireitoGest, página inicial"><MarcaLogo size={26} /><strong>Direito<span>Gest</span></strong></a>
        <a href="/" className="lg-voltar"><ArrowLeft size={16} /> Voltar ao site</a>
      </div>
    </header>
    <main className="lg-wrap lg-main">
      <p className="lg-olho">Documentos do DireitoGest</p>
      <h1>{doc.titulo}</h1>
      <p className="lg-resumo">{doc.resumo}</p>
      <p className="lg-versao">Versão em vigor: {VERSAO_LEGIVEL}</p>
      <nav className="lg-indice" aria-label="Seções">
        {doc.secoes.map((s, i) => <a key={s.titulo} href={`#s${i + 1}`}>{s.titulo}</a>)}
      </nav>
      {doc.secoes.map((s, i) => <section key={s.titulo} id={`s${i + 1}`}>
        <h2>{s.titulo}</h2>
        {s.paragrafos.map((p, k) => <p key={k}>{p}</p>)}
      </section>)}
      <p className="lg-outro">Veja também: <a href={`/${outro.slug}`}>{outro.titulo}</a></p>
    </main>
    <footer className="lg-rodape"><div className="lg-wrap">© {new Date().getFullYear()} DireitoGest · Growthfy Tech</div></footer>
  </div>
}
