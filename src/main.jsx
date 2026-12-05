import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { LanguageProvider } from './contexts/LanguageContext.jsx'
import './index.css'
import { importDraftFromHash, markDraftCookie } from './utils/draftTransfer'

// A draft handed over from bandhan.app arrives in the URL fragment; save it before the app reads storage
importDraftFromHash()
markDraftCookie()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </React.StrictMode>,
)
