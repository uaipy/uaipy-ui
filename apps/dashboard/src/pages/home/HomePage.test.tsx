import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { HomePage } from './HomePage'

describe('home', () => {
  it('renderiza os indicadores e os ícones Lucide sem assets ausentes', () => {
    const markup = renderToStaticMarkup(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    )
    expect(markup).toContain('Projetos ativos')
    expect(markup).toContain('Dispositivos recentes')
    expect(markup).toContain('lucide')
  })
})
