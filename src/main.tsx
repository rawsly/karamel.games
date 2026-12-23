import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import './ui/select.css'
import App from './App.tsx'
import { AppErrorBoundary } from './app/AppErrorBoundary.tsx'
import { logger } from './platform/browserLogger.ts'

logger.info('app_started', { route: window.location.pathname })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppErrorBoundary logger={logger}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </AppErrorBoundary>
  </StrictMode>,
)
