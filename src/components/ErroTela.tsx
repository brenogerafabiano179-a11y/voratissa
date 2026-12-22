import { Component, type ReactNode } from "react"
import { reportarErro } from "../lib/monitor"

/** Se uma tela quebrar, mostra um aviso amigável em vez de tela branca e registra o erro. */
export class ErroTela extends Component<{ children: ReactNode; chave?: string }, { erro: boolean }> {
  state = { erro: false }
  static getDerivedStateFromError() { return { erro: true } }
  componentDidCatch(erro: unknown) { reportarErro(erro, "tela") }
  componentDidUpdate(anterior: { chave?: string }) {
    // Trocar de tela limpa o aviso.
    if (this.state.erro && anterior.chave !== this.props.chave) this.setState({ erro: false })
  }
  render() {
    if (!this.state.erro) return this.props.children
    return <div className="page"><div className="card" style={{ padding: 28, maxWidth: 560 }}>
      <h2 style={{ marginTop: 0 }}>Algo deu errado nesta tela</h2>
      <p className="x-muted">O erro já foi registrado e a equipe do DireitoGest vai analisar. Seus dados estão salvos. Tente recarregar a página.</p>
      <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
        <button className="btn btn-primary" onClick={() => location.reload()}>Recarregar a página</button>
      </div>
    </div></div>
  }
}
