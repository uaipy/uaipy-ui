import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ContactSection } from './ContactSection'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container: HTMLDivElement
let root: Root

function type(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto = Object.getPrototypeOf(el) as HTMLInputElement
  Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, value)
  el.dispatchEvent(new Event('input', { bubbles: true }))
}

beforeEach(() => {
  container = document.createElement('div')
  document.body.append(container)
  root = createRoot(container)
  act(() => root.render(<ContactSection />))
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
  vi.restoreAllMocks()
  window.dataLayer = undefined
})

describe('ContactSection', () => {
  it('mantém o botão habilitado e mostra erros acessíveis ao enviar vazio', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    const button = container.querySelector<HTMLButtonElement>('button[type="submit"]')!
    expect(button.disabled).toBe(false)

    act(() => button.click())

    const name = container.querySelector<HTMLInputElement>('#name')!
    expect(open).not.toHaveBeenCalled()
    expect(name.getAttribute('aria-invalid')).toBe('true')
    expect(name.getAttribute('aria-describedby')).toBe('name-error')
    expect(container.querySelector('#name-error')).not.toBeNull()
    expect(container.querySelector('#message-error')).not.toBeNull()
    expect(document.activeElement).toBe(name)
    expect(window.dataLayer?.at(-1)).toMatchObject({ event: 'contact_error' })
  })

  it('abre o WhatsApp com a mensagem e registra a conversão', () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null)
    act(() => type(container.querySelector<HTMLInputElement>('#name')!, 'Ana'))
    act(() => type(container.querySelector<HTMLTextAreaElement>('#message')!, 'Quero conhecer'))
    act(() => container.querySelector<HTMLButtonElement>('button[type="submit"]')!.click())

    expect(open).toHaveBeenCalledTimes(1)
    const url = open.mock.calls[0][0] as string
    expect(url).toMatch(/^https:\/\/wa\.me\/\d*\?text=/)
    expect(decodeURIComponent(url)).toContain('Meu nome é Ana')
    expect(window.dataLayer?.map((e) => e.event)).toEqual(['contact_start', 'contact_submit'])
  })
})
