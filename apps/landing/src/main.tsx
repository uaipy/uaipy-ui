import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import '@fontsource-variable/inter'
import '@uaipy/ui/styles.css'
import './styles.css'
import { queryClient } from './lib/query-client'
import { LandingPage } from './pages/LandingPage'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <LandingPage />
    </QueryClientProvider>
  </StrictMode>,
)
