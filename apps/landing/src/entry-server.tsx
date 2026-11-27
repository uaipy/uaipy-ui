// Usado só no build (scripts/prerender.mjs): gera o HTML estático da landing e o JSON-LD.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { LandingPage } from './pages/LandingPage'
import { buildStructuredData } from './content/site'

export function render() {
  // client novo e vazio: o HTML sai no estado "carregando" e os dados da API chegam no navegador
  const queryClient = new QueryClient()
  return renderToString(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <LandingPage />
      </QueryClientProvider>
    </StrictMode>,
  )
}

export function structuredData() {
  // "<" escapado para o JSON nunca fechar a tag <script> antes da hora
  return JSON.stringify(buildStructuredData()).replace(/</g, '\\u003c')
}
