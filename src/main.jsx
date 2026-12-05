import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import { LanguageProvider } from './contexts/LanguageContext.jsx'
import './index.css'
import { markDraftCookie } from './utils/draftTransfer'

// Marks browsers that hold a saved draft, so the move to theweddinglabs.com can carry it across
markDraftCookie()

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </React.StrictMode>,
)
