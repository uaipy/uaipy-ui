import { useState, type FormEvent } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Button, Typography, notify } from '@uaipy/ui'

import { errorMessage } from '../../../components/dashboard/QueryError'
import { sessionStore, useSession } from '../../../lib/session'
import { usersService } from '../../../services/resources-service'

function formatPhone(phone: string) {
  const digits = phone.replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, '')
  if (digits.length !== 11) return phone
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`
}

export function ProfileForm() {
  const session = useSession()
  const user = session?.user
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const save = useMutation({
    mutationFn: () => usersService.update(user!.id, { name: name.trim(), email: email.trim() }),
    onSuccess: (updated) => {
      if (session)
        sessionStore.set({
          ...session,
          user: { ...session.user, name: updated.name, email: updated.email },
        })
      notify({
        variant: 'success',
        title: 'Dados atualizados',
        description: 'As informações do perfil foram salvas.',
      })
    },
    onError: (error) =>
      notify({
        variant: 'danger',
        title: 'Não foi possível salvar',
        description: errorMessage(error, 'Tente novamente.'),
      }),
  })
  const changed = !!user && (name.trim() !== user.name || email.trim() !== user.email)
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (user && changed) save.mutate()
  }
  return (
    <section
      className="dashboard-panel dashboard-profile-panel"
      aria-labelledby="personal-data-title"
    >
      <div className="dashboard-panel-heading">
        <Typography as="h2" size="xl" id="personal-data-title">
          Dados pessoais
        </Typography>
        <p>Informações usadas para identificar sua conta</p>
      </div>
      <form onSubmit={submit}>
        <div className="dashboard-form-grid">
          <label>
            Nome
            <input
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Digite seu nome"
              autoComplete="name"
            />
          </label>
          <label>
            E-mail
            <input
              required
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Digite seu e-mail"
              autoComplete="email"
            />
          </label>
          <label>
            Telefone
            <input
              type="tel"
              value={user ? formatPhone(user.phone) : ''}
              readOnly
              aria-describedby="phone-hint"
              placeholder="Digite seu telefone"
            />
            <span id="phone-hint" className="dashboard-field-hint">
              Usado para o código via WhatsApp
            </span>
          </label>
          <label>
            Organização
            <input disabled placeholder="Disponível em breve" />
          </label>
        </div>
        <Button type="submit" loading={save.isPending} disabled={!changed}>
          Salvar alterações
        </Button>
      </form>
    </section>
  )
}
