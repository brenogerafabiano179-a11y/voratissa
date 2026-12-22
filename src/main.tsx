import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { SessaoProvider } from './lib/sessao'
import { iniciarMonitor } from './lib/monitor'
import { ErroTela } from './components/ErroTela'
import './index.css'
import "./dark.css"
import "./extensions.css"

iniciarMonitor()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErroTela>
      <SessaoProvider>
        <App />
      </SessaoProvider>
    </ErroTela>
  </React.StrictMode>,
)
