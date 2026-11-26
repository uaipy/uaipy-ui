import { useState, type FormEvent } from 'react'
import { Button } from '@uaipy/ui'
import { lpAssets } from '../../assets/lp'

export function ContactSection() {
  const [name, setName] = useState('')
  const [message, setMessage] = useState('')
  // só libera o envio com os dois campos preenchidos (espaços em branco não contam)
  const isIncomplete = !name.trim() || !message.trim()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isIncomplete) return
    const text = `Meu nome é ${name}, venho da Landing Page. ${message}`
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
          <Button type="submit" leftIcon={<img src={lpAssets.whatsapp} alt="" width={18} height={18} />} disabled={isIncomplete}>
            Enviar para WhatsApp
          </Button>
          <small>* Você será redirecionado para o WhatsApp após o envio.</small>
        </div>
      </form>
    </section>
  )
}
