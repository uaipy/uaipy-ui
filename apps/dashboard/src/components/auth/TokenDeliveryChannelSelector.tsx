import { Mail, MessageCircle } from 'lucide-react'
import type { TokenDeliveryChannel } from '../../types/auth'

interface TokenDeliveryChannelSelectorProps {
  value: TokenDeliveryChannel
  onChange: (channel: TokenDeliveryChannel) => void
}

const options = [
  {
    id: 'email',
    label: 'E-mail',
    description: 'Receba o código no e-mail cadastrado',
    icon: Mail,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    description: 'Receba o código no seu WhatsApp',
    icon: MessageCircle,
  },
] as const

export function TokenDeliveryChannelSelector({
  value,
  onChange,
}: TokenDeliveryChannelSelectorProps) {
  return (
    <fieldset className="auth-channel-selector">
      <legend>Como deseja receber o código?</legend>
      <div className="auth-channel-options">
        {options.map(({ id, label, description, icon: Icon }) => {
          const disabled = id === 'whatsapp'
          return (
            <button
              key={id}
              type="button"
              className={`auth-channel-option${value === id ? ' is-selected' : ''}`}
              onClick={() => onChange(id)}
              aria-pressed={value === id}
              disabled={disabled}
            >
              <span className="auth-channel-title">
                <Icon size={20} aria-hidden="true" />
                <strong>{label}</strong>
                {disabled && <span className="auth-channel-soon">Em breve</span>}
              </span>
              <span className="auth-channel-description">{description}</span>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
