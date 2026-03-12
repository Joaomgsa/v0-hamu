import type { AppSessionUser } from "@/lib/auth/roles"

type DevUserCredentials = AppSessionUser & {
  password: string
}

// Dev-only bootstrap users for local testing.
export const DEV_USERS: DevUserCredentials[] = [
  {
    id: "u-adv-1",
    name: "Dra. Helena Rocha",
    email: "advogado@hamu.local",
    password: "123456",
    role: "ADVOGADO_RESPONSAVEL",
    oabStatus: "VALIDA",
  },
  {
    id: "u-ass-1",
    name: "Lucas Mendes",
    email: "assistente@hamu.local",
    password: "123456",
    role: "ASSISTENTE_JURIDICO",
    oabStatus: "NAO_APLICAVEL",
  },
  {
    id: "u-ges-1",
    name: "Patricia Gomes",
    email: "gestor@hamu.local",
    password: "123456",
    role: "GESTOR_JURIDICO",
    oabStatus: "NAO_APLICAVEL",
  },
  {
    id: "u-cli-1",
    name: "Empresa Exemplo",
    email: "cliente@hamu.local",
    password: "123456",
    role: "CLIENTE_EMPRESA",
    oabStatus: "NAO_APLICAVEL",
  },
  {
    id: "u-adm-1",
    name: "Admin Plataforma",
    email: "admin@hamu.local",
    password: "123456",
    role: "ADMIN_PLATAFORMA",
    oabStatus: "NAO_APLICAVEL",
  },
]

export function findDevUserByCredentials(email: string, password: string) {
  return DEV_USERS.find(
    (user) => user.email.toLowerCase() === email.toLowerCase().trim() && user.password === password,
  )
}
