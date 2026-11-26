import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import '@uaipy/ui/styles.css'
import './styles.css'
import { LandingPage } from './pages/LandingPage'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <LandingPage />
  </StrictMode>
)

// no build o HTML já vem pré-renderizado (scripts/prerender.mjs); no `vite dev` o root está vazio
if (container.hasChildNodes()) hydrateRoot(container, app)
else createRoot(container).render(app)
