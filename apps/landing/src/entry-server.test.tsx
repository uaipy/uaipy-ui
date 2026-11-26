import { describe, expect, it } from 'vitest'
import { render, structuredData } from './entry-server'
import { FAQ } from './content/site'

describe('pré-render da landing', () => {
  const html = render()

  it('entrega o conteúdo principal no HTML, com um único h1', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1)
    expect(html).toContain('centrais de IoT')
    expect(html).toContain('id="contato"')
    for (const { question } of FAQ) expect(html).toContain(question)
  })

  it('serializa o JSON-LD sem permitir fechar a tag script', () => {
    const json = structuredData()
    expect(json).not.toContain('<')
    expect(JSON.parse(json)['@context']).toBe('https://schema.org')
  })
})
