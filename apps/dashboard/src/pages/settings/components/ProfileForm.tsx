import { useState, type FormEvent } from 'react'
import { Button, Typography, notify } from '@uaipy/ui'

const initialProfile = {
  name: 'Renata Souza',
  email: 'renata@uaipy.com.br',
  phone: '(31) 99999-0000',
  organization: 'UAI.py',
}

export function ProfileForm() {
  const [profile, setProfile] = useState(initialProfile)
  const update = (field: keyof typeof profile, value: string) =>
    setProfile((current) => ({ ...current, [field]: value }))
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    notify({
      variant: 'success',
      title: 'Dados atualizados',
      description: 'As informações do perfil foram salvas.',
    })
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
            <input value={profile.name} onChange={(event) => update('name', event.target.value)} />
          </label>
          <label>
            E-mail
            <input
              type="email"
              value={profile.email}
              onChange={(event) => update('email', event.target.value)}
            />
          </label>
          <label>
            Telefone
            <input
              type="tel"
              value={profile.phone}
              onChange={(event) => update('phone', event.target.value)}
            />
          </label>
          <label>
            Organização
            <input
              value={profile.organization}
              onChange={(event) => update('organization', event.target.value)}
            />
          </label>
        </div>
        <Button type="submit">Salvar alterações</Button>
      </form>
    </section>
  )
}
