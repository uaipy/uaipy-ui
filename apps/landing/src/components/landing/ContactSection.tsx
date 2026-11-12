import { useState, type FormEvent } from 'react'
import { Button } from '@uaipy/ui'

export function ContactSection() {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = `Olá, meu nome é ${name}. ${message}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <section id="contato" className="contact-section lp-container" aria-labelledby="contact-title">
      <div>
        <h2 id="contact-title">Entre em contato conosco!</h2>
        <p>
          Tire dúvidas, proponha parcerias ou compartilhe o que você está desenvolvendo com a
          UAI.py.
        </p>
      </div>
      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Nome completo</label>
        <input
          id="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ex: Ana Clara Custodio"
          required
        />
        <label htmlFor="message">Mensagem</label>
        <textarea
          id="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Gostaria de marcar uma reunião para...."
          required
        />
        <div className="form-footer">
          <small>Você será redirecionado para o WhatsApp após o envio.</small>
          <Button type="submit">Enviar para WhatsApp</Button>
        </div>
      </form>
    </section>
  )
}
