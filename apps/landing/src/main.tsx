import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@uaipy/ui/styles.css'
import './styles.css'
import { LandingPage } from './pages/LandingPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LandingPage />
  </StrictMode>,
)
