export type TokenDeliveryChannel = 'email' | 'whatsapp'
export type AccountType = 'scientist' | 'enthusiast'

export interface Registration {
  name: string
  email: string
  phone: string
  accountType: AccountType
}

export interface AuthRequest {
  channel: TokenDeliveryChannel
  /** E-mail no canal email; telefone no canal whatsapp. */
  recipient: string
}

export interface CodeRouteState {
  recipient: string
  channel: TokenDeliveryChannel
}
