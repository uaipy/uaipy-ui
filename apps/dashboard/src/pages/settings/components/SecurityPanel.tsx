import { useNavigate } from 'react-router-dom'
import { Button, Typography } from '@uaipy/ui'

import { useQueryClient } from '@tanstack/react-query'
import { authService } from '../../../services/auth-service'

/** O login é sem senha (código por e-mail/WhatsApp): o painel mostra o método e encerra a sessão. */
export function SecurityPanel() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const logout = () => {
    authService.logout()
    queryClient.clear()
    navigate('/login', { replace: true })
  }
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
        Método de acesso
        <input value="Código de uso único por e-mail" readOnly />
      </label>
      <Button variant="ghost" type="button" onClick={logout}>
        Sair da conta
      </Button>
    </section>
  )
}
