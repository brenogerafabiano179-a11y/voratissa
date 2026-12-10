import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { SessaoProvider } from './lib/sessao'
import './index.css'
import "./dark.css"
import "./extensions.css"

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <SessaoProvider>
      <App />
    </SessaoProvider>
  </React.StrictMode>,
)
