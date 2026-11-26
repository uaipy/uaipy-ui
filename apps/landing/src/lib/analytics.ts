// Camada mínima de mensuração, pronta para o Google Tag Manager.
// Nenhuma ferramenta é carregada aqui: os eventos só vão para `window.dataLayer`, que o GTM lê
// quando (e se) for instalado com um ID válido e consentimento de cookies (LGPD).
//
// Eventos emitidos:
// - cta_click        { cta, location }  cliques em elementos com data-track="nome-do-cta"
// - contact_start    { location }       primeira digitação no formulário de contato
// - contact_submit   { location }       envio válido para o WhatsApp (conversão principal)
// - contact_error    { location, fields } tentativa de envio com campos vazios

type EventParams = Record<string, string | number | boolean | undefined>

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[]
  }
}

export function trackEvent(event: string, params: EventParams = {}) {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer ?? []
  window.dataLayer.push({ event, ...params })
}

/** Um único listener para todos os links/botões marcados com data-track. */
export function trackCtaClicks(root: Document = document) {
  const onClick = (event: MouseEvent) => {
    const target = (event.target as Element | null)?.closest<HTMLElement>('[data-track]')
    if (!target) return
    trackEvent('cta_click', {
      cta: target.dataset.track,
      location: target.closest('[data-section]')?.getAttribute('data-section') ?? undefined,
    })
  }
  root.addEventListener('click', onClick)
  return () => root.removeEventListener('click', onClick)
}
