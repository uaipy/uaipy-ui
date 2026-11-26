import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@uaipy/ui'
import { lpAssets } from '../../assets/lp'
import { buildWhatsAppUrl } from '../../content/site'
import { trackEvent } from '../../lib/analytics'

type Field = 'name' | 'message'

const errorText: Record<Field, string> = {
  name: 'Informe seu nome para a equipe saber com quem está falando.',
  message: 'Escreva sua mensagem, por exemplo, a dúvida ou a parceria que você quer propor.',
}

const reasons = [
  'Tirar dúvidas sobre o projeto',
  'Propor parcerias com sua instituição ou empresa',
  'Compartilhar o que você está desenvolvendo com IoT',
] as const

export function ContactSection() {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Field[]>([])
  const hasStarted = useRef(false)
  const nameRef = useRef<HTMLInputElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  function markStarted() {
    if (hasStarted.current) return
    hasStarted.current = true
    trackEvent('contact_start', { location: 'contato' })
  }

  // valida no envio (o botão fica sempre habilitado) e leva o foco ao primeiro campo pendente
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const missing: Field[] = []
    if (!name.trim()) missing.push('name')
    if (!message.trim()) missing.push('message')
    setErrors(missing)

    if (missing.length > 0) {
      trackEvent('contact_error', { location: 'contato', fields: missing.join(',') })
      ;(missing[0] === 'name' ? nameRef : messageRef).current?.focus()
      return
    }

    trackEvent('contact_submit', { location: 'contato' })
    window.open(buildWhatsAppUrl(name, message), '_blank', 'noopener,noreferrer')
  }

  function clearError(field: Field) {
    if (errors.includes(field)) setErrors((current) => current.filter((f) => f !== field))
  }

  const nameInvalid = errors.includes('name')
  const messageInvalid = errors.includes('message')

  return (
    <section
      id="contato"
      className="contact-section lp-container"
      aria-labelledby="contact-title"
      data-section="contato"
    >
      <div className="contact-intro">
        <h2 id="contact-title">Fale com a equipe UAI.py</h2>
        <p>Mande uma mensagem pelo WhatsApp para:</p>
        <ul className="contact-reasons">
          {reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="name">Nome</label>
        <input
          id="name"
          ref={nameRef}
          name="name"
          autoComplete="name"
          value={name}
          onChange={(event) => {
            markStarted()
            clearError('name')
            setName(event.target.value)
          }}
          placeholder="Ex.: Ana Clara Custodio"
          aria-invalid={nameInvalid || undefined}
          aria-describedby={nameInvalid ? 'name-error' : undefined}
          required
        />
        {nameInvalid && (
          <p id="name-error" className="field-error">
            {errorText.name}
          </p>
        )}
        <label htmlFor="message">Mensagem</label>
        <textarea
          id="message"
          ref={messageRef}
          name="message"
          value={message}
          onChange={(event) => {
            markStarted()
            clearError('message')
            setMessage(event.target.value)
          }}
          placeholder="Ex.: Gostaria de marcar uma reunião para conhecer o projeto."
          aria-invalid={messageInvalid || undefined}
          aria-describedby={messageInvalid ? 'message-error' : 'message-hint'}
          required
        />
        {messageInvalid && (
          <p id="message-error" className="field-error">
            {errorText.message}
          </p>
        )}
        <div className="form-footer">
          <Button
            type="submit"
            leftIcon={<img src={lpAssets.whatsapp} alt="" width={18} height={18} />}
          >
            Enviar pelo WhatsApp
          </Button>
          <small id="message-hint">
            O WhatsApp abre em uma nova aba com a sua mensagem pronta. Nada é enviado antes de você
            confirmar.
          </small>
        </div>
      </form>
    </section>
  )
}
