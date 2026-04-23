export interface EmailAddress {
  name?: string
  address: string
}

export interface SendEmailOptions {
  to: EmailAddress | EmailAddress[]
  subject: string
  /** Corpo em texto simples (fallback para clientes sem suporte a HTML) */
  text: string
  /** Corpo em HTML */
  html?: string
}

export interface EmailResult {
  messageId: string
  accepted: string[]
  rejected: string[]
}
