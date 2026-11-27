import { describe, expect, it } from 'vitest'
import indexHtml from '../../index.html?raw'
import { FAQ, SITE, buildStructuredData, buildWhatsAppUrl } from './site'

describe('metadados de SEO', () => {
  it('mantém o index.html alinhado com SITE', () => {
    expect(indexHtml).toContain(`<title>${SITE.title}</title>`)
    expect(indexHtml).toContain(`content="${SITE.description}"`)
    expect(indexHtml).toContain(`<link rel="canonical" href="${SITE.url}" />`)
    expect(indexHtml).toContain(`content="${SITE.ogImageUrl}"`)
  })

  it('usa title e description dentro do que o Google exibe', () => {
    expect(SITE.title.length).toBeLessThanOrEqual(60)
    expect(SITE.description.length).toBeGreaterThanOrEqual(120)
    expect(SITE.description.length).toBeLessThanOrEqual(165)
  })

  it('gera um FAQPage com as mesmas perguntas exibidas na página', () => {
    const graph = buildStructuredData()['@graph']
    const faq = graph.find((node) => node['@type'] === 'FAQPage') as {
      mainEntity: { name: string }[]
    }
    expect(faq.mainEntity.map((q) => q.name)).toEqual(FAQ.map((q) => q.question))
    expect(graph.map((node) => node['@type'])).toEqual([
      'Organization',
      'WebSite',
      'WebPage',
      'FAQPage',
    ])
  })
})

describe('buildWhatsAppUrl', () => {
  it('envia para o número configurado com a mensagem codificada', () => {
    const url = buildWhatsAppUrl(' Ana ', ' Quero uma parceria ', '5534000000000')
    expect(url.startsWith('https://wa.me/5534000000000?text=')).toBe(true)
    expect(decodeURIComponent(url.split('text=')[1])).toBe(
      'Olá! Meu nome é Ana e vim pelo site da UAI.py. Quero uma parceria',
    )
  })

  it('sem número, deixa a pessoa escolher o contato no WhatsApp', () => {
    expect(buildWhatsAppUrl('Ana', 'Oi', undefined).startsWith('https://wa.me/?text=')).toBe(true)
  })
})
