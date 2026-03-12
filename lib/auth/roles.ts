export const USER_ROLES = [
  "ADVOGADO_RESPONSAVEL",
  "ASSISTENTE_JURIDICO",
  "GESTOR_JURIDICO",
  "CLIENTE_EMPRESA",
  "ADMIN_PLATAFORMA",
] as const

export type UserRole = (typeof USER_ROLES)[number]

export const OAB_STATUS = ["VALIDA", "INVALIDA", "NAO_APLICAVEL"] as const

export type OabStatus = (typeof OAB_STATUS)[number]

export type AppSessionUser = {
  id: string
  name?: string | null
  email?: string | null
  role: UserRole
  oabStatus: OabStatus
}
