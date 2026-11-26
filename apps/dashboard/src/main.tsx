import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { AppProviders } from './contexts/AppProviders'
import { AppRoutes } from './routes/AppRoutes'
import '@fontsource-variable/inter'
import '@uaipy/ui/styles.css'
import './styles.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <AppRoutes />
    </AppProviders>
  </StrictMode>,
)
