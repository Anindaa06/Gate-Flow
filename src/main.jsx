import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App.jsx'
import { registerSW } from 'virtual:pwa-register'
import SyncWorker from './offline/SyncWorker.jsx'
import { ToastProvider } from './components/ToastProvider.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import './styles/tokens.css'
import './styles/global.css'
import './styles/components.css'
import './styles/layouts.css'
import './styles/faculty.css'

registerSW({ immediate: true })

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <SyncWorker />
          <App />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)
