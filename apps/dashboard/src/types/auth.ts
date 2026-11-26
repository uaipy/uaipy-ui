export type TokenDeliveryChannel = 'email' | 'whatsapp'
export type AccountType = 'scientist' | 'enthusiast'

export interface AuthRequest {
  channel: TokenDeliveryChannel
  recipient: string
  registration?: { name: string; email: string; phone: string; accountType: AccountType }
}

export interface CodeRouteState {
  recipient: string
  channel: TokenDeliveryChannel
}
