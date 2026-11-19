import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { Typography } from '@uaipy/ui'

const STORAGE_KEY = 'uaipy.preferences'
type Preferences = { theme: string; notifications: string }
const defaults: Preferences = { theme: 'Claro', notifications: 'Ativadas' }

function load(): Preferences {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') }
  } catch {
    return defaults
  }
}

/** Preferências locais do navegador (a API ainda não tem endpoint para elas). */
export function PreferencesPanel() {
  const [preferences, setPreferences] = useState(load)
  const update = (field: keyof Preferences, value: string) => {
    const next = { ...preferences, [field]: value }
    setPreferences(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch {
      // armazenamento indisponível: mantém só em memória
    }
  }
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
          <select
            value={preferences.theme}
            onChange={(event) => update('theme', event.target.value)}
          >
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
          <select
            value={preferences.notifications}
            onChange={(event) => update('notifications', event.target.value)}
          >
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
