import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Typography } from '@uaipy/ui'

export function PreferencesPanel() {
  const [theme, setTheme] = useState('Claro')
  const [notifications, setNotifications] = useState('Ativadas')
  return (
    <section
      className="dashboard-panel dashboard-preferences-panel"
      aria-labelledby="preferences-heading"
    >
      <div className="dashboard-panel-heading">
        <Typography as="h2" size="xl" id="preferences-heading">
          Preferências
        </Typography>
        <p>Personalize a experiência da plataforma</p>
      </div>
      <label>
        Tema
        <span className="dashboard-input-wrap">
          <select value={theme} onChange={(event) => setTheme(event.target.value)}>
            <option>Claro</option>
            <option>Escuro</option>
            <option>Sistema</option>
          </select>
          <ChevronDown aria-hidden="true" size={16} />
        </span>
      </label>
      <label>
        Notificações
        <span className="dashboard-input-wrap">
          <select value={notifications} onChange={(event) => setNotifications(event.target.value)}>
            <option>Ativadas</option>
            <option>Somente alertas</option>
            <option>Desativadas</option>
          </select>
          <ChevronDown aria-hidden="true" size={16} />
        </span>
      </label>
    </section>
  )
}
