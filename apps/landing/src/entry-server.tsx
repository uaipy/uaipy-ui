// Usado só no build (scripts/prerender.mjs): gera o HTML estático da landing e o JSON-LD.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { LandingPage } from './pages/LandingPage'
import { buildStructuredData } from './content/site'

export function render() {
  return renderToString(
    <StrictMode>
      <LandingPage />
    </StrictMode>,
  )
}

export function structuredData() {
  // "<" escapado para o JSON nunca fechar a tag <script> antes da hora
  return JSON.stringify(buildStructuredData()).replace(/</g, '\\u003c')
}
