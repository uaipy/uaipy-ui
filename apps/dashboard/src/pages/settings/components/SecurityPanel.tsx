import { useState } from 'react'
import { Button, Typography, notify } from '@uaipy/ui'

export function SecurityPanel() {
  const [password, setPassword] = useState('uaipy2026')
  return (
    <section
      className="dashboard-panel dashboard-security-panel"
      aria-labelledby="security-heading"
    >
      <div className="dashboard-panel-heading">
        <Typography as="h2" size="xl" id="security-heading">
          Segurança
        </Typography>
        <p>Proteja o acesso à sua conta</p>
      </div>
      <label>
        Senha
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>
      <Button
        variant="ghost"
        type="button"
        onClick={() =>
          notify({
            variant: 'info',
            title: 'Alteração de senha',
            description: 'Enviaremos as instruções para o e-mail cadastrado.',
          })
        }
      >
        Alterar senha
      </Button>
    </section>
  )
}
