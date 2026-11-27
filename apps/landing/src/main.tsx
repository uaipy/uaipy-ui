import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import '@fontsource-variable/inter'
import '@uaipy/ui/styles.css'
import './styles.css'
import { queryClient } from './lib/query-client'
import { LandingPage } from './pages/LandingPage'

const container = document.getElementById('root')!
const app = (
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <LandingPage />
    </QueryClientProvider>
  </StrictMode>
)

// no build o HTML já vem pré-renderizado (scripts/prerender.mjs); no `vite dev` o root está vazio
if (container.hasChildNodes()) hydrateRoot(container, app)
else createRoot(container).render(app)
