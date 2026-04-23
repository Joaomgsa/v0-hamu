import type { OabStatus, UserRole } from "@/lib/auth/roles"

export const CASE_ACTIONS = {
  PROCESS_READ: "process:read",
  PROCESS_CREATE: "process:create",
  PROCESS_EDIT: "process:edit",
  MOVEMENT_REGISTER: "movement:register",
  DEADLINE_MANAGE: "deadline:manage",
  DOCUMENT_UPLOAD: "document:upload",
  AGREEMENT_REGISTER: "agreement:register",
  AGREEMENT_APPROVE: "agreement:approve",
  DOCUMENT_SIGN: "document:sign",
  MONITORING_READ: "monitoring:read",
  MONITORING_CREATE: "monitoring:create",
  MONITORING_PAUSE: "monitoring:pause",
  MONITORING_DELETE: "monitoring:delete",
  MONITORING_QUERY_MANUAL: "monitoring:query:manual",
} as const

export type CourtCaseAction = (typeof CASE_ACTIONS)[keyof typeof CASE_ACTIONS]

const ROLE_PERMISSIONS: Record<UserRole, CourtCaseAction[]> = {
  CLIENTE_EMPRESA: [CASE_ACTIONS.PROCESS_READ],
  ASSISTENTE_JURIDICO: [
    CASE_ACTIONS.PROCESS_READ,
    CASE_ACTIONS.MOVEMENT_REGISTER,
    CASE_ACTIONS.DEADLINE_MANAGE,
    CASE_ACTIONS.DOCUMENT_UPLOAD,
    CASE_ACTIONS.MONITORING_READ,
  ],
  ADVOGADO_RESPONSAVEL: [
    CASE_ACTIONS.PROCESS_READ,
    CASE_ACTIONS.PROCESS_CREATE,
    CASE_ACTIONS.PROCESS_EDIT,
    CASE_ACTIONS.MOVEMENT_REGISTER,
    CASE_ACTIONS.DEADLINE_MANAGE,
    CASE_ACTIONS.DOCUMENT_UPLOAD,
    CASE_ACTIONS.AGREEMENT_REGISTER,
    CASE_ACTIONS.DOCUMENT_SIGN,
    CASE_ACTIONS.MONITORING_READ,
    CASE_ACTIONS.MONITORING_CREATE,
    CASE_ACTIONS.MONITORING_PAUSE,
    CASE_ACTIONS.MONITORING_DELETE,
    CASE_ACTIONS.MONITORING_QUERY_MANUAL,
  ],
  GESTOR_JURIDICO: [
    CASE_ACTIONS.PROCESS_READ,
    CASE_ACTIONS.PROCESS_CREATE,
    CASE_ACTIONS.PROCESS_EDIT,
    CASE_ACTIONS.MOVEMENT_REGISTER,
    CASE_ACTIONS.DEADLINE_MANAGE,
    CASE_ACTIONS.DOCUMENT_UPLOAD,
    CASE_ACTIONS.AGREEMENT_REGISTER,
    CASE_ACTIONS.AGREEMENT_APPROVE,
    CASE_ACTIONS.MONITORING_READ,
    CASE_ACTIONS.MONITORING_CREATE,
    CASE_ACTIONS.MONITORING_PAUSE,
    CASE_ACTIONS.MONITORING_DELETE,
    CASE_ACTIONS.MONITORING_QUERY_MANUAL,
  ],
  ADMIN_PLATAFORMA: [
    CASE_ACTIONS.PROCESS_READ,
    CASE_ACTIONS.PROCESS_CREATE,
    CASE_ACTIONS.PROCESS_EDIT,
    CASE_ACTIONS.MOVEMENT_REGISTER,
    CASE_ACTIONS.DEADLINE_MANAGE,
    CASE_ACTIONS.DOCUMENT_UPLOAD,
    CASE_ACTIONS.AGREEMENT_REGISTER,
    CASE_ACTIONS.AGREEMENT_APPROVE,
    CASE_ACTIONS.DOCUMENT_SIGN,
    CASE_ACTIONS.MONITORING_READ,
    CASE_ACTIONS.MONITORING_CREATE,
    CASE_ACTIONS.MONITORING_PAUSE,
    CASE_ACTIONS.MONITORING_DELETE,
    CASE_ACTIONS.MONITORING_QUERY_MANUAL,
  ],
}

export const ROLE_LABELS: Record<UserRole, string> = {
  ADVOGADO_RESPONSAVEL: "Advogado Responsavel",
  ASSISTENTE_JURIDICO: "Assistente Juridico",
  GESTOR_JURIDICO: "Gestor Juridico",
  CLIENTE_EMPRESA: "Cliente / Empresa",
  ADMIN_PLATAFORMA: "Admin da Plataforma",
}

export function canPerformAction(role: UserRole, action: CourtCaseAction): boolean {
  return (ROLE_PERMISSIONS[role] ?? []).includes(action)
}

export function canSignDocuments(role: UserRole, oabStatus: OabStatus): boolean {
  if (role === "ADMIN_PLATAFORMA") return true
  return role === "ADVOGADO_RESPONSAVEL" && oabStatus === "VALIDA"
}

type PathRule = {
  pathPrefix: string
  allowedRoles: UserRole[]
  requiresValidOab?: boolean
}

const ROUTE_RULES: PathRule[] = [
  {
    pathPrefix: "/cases/admin",
    allowedRoles: ["ADMIN_PLATAFORMA"],
  },
  {
    pathPrefix: "/cases/monitoring",
    allowedRoles: [
      "GESTOR_JURIDICO",
      "ADVOGADO_RESPONSAVEL",
      "ASSISTENTE_JURIDICO",
      "ADMIN_PLATAFORMA",
    ],
  },
  {
    pathPrefix: "/cases/agreements/approvals",
    allowedRoles: ["GESTOR_JURIDICO", "ADMIN_PLATAFORMA"],
  },
  {
    pathPrefix: "/cases/signature",
    allowedRoles: ["ADVOGADO_RESPONSAVEL", "ADMIN_PLATAFORMA"],
    requiresValidOab: true,
  },
  {
    pathPrefix: "/cases/operations",
    allowedRoles: [
      "ASSISTENTE_JURIDICO",
      "ADVOGADO_RESPONSAVEL",
      "GESTOR_JURIDICO",
      "ADMIN_PLATAFORMA",
    ],
  },
]

export function canAccessPath(pathname: string, role: UserRole, oabStatus: OabStatus): boolean {
  const matchedRule = ROUTE_RULES.find((rule) => pathname.startsWith(rule.pathPrefix))
  if (!matchedRule) return true

  if (!matchedRule.allowedRoles.includes(role)) return false
  if (matchedRule.requiresValidOab && !canSignDocuments(role, oabStatus)) return false

  return true
}
