import { describe, it, expect } from "vitest"
import { CASE_ACTIONS, canPerformAction, canAccessPath } from "../../lib/auth/permissions"
import type { UserRole } from "../../lib/auth/roles"

// Ações de monitoramento
const {
  MONITORING_READ,
  MONITORING_CREATE,
  MONITORING_PAUSE,
  MONITORING_DELETE,
  MONITORING_QUERY_MANUAL,
} = CASE_ACTIONS

const ALL_ROLES: UserRole[] = [
  "GESTOR_JURIDICO",
  "ADVOGADO_RESPONSAVEL",
  "ASSISTENTE_JURIDICO",
  "ADMIN_PLATAFORMA",
  "CLIENTE_EMPRESA",
]

// Matriz esperada por role
const MATRIX: Record<UserRole, Record<string, boolean>> = {
  GESTOR_JURIDICO: {
    [MONITORING_READ]: true,
    [MONITORING_CREATE]: true,
    [MONITORING_PAUSE]: true,
    [MONITORING_DELETE]: true,
    [MONITORING_QUERY_MANUAL]: true,
  },
  ADVOGADO_RESPONSAVEL: {
    [MONITORING_READ]: true,
    [MONITORING_CREATE]: true,
    [MONITORING_PAUSE]: true,
    [MONITORING_DELETE]: true,
    [MONITORING_QUERY_MANUAL]: true,
  },
  ASSISTENTE_JURIDICO: {
    [MONITORING_READ]: true,
    [MONITORING_CREATE]: false,
    [MONITORING_PAUSE]: false,
    [MONITORING_DELETE]: false,
    [MONITORING_QUERY_MANUAL]: false,
  },
  ADMIN_PLATAFORMA: {
    [MONITORING_READ]: true,
    [MONITORING_CREATE]: true,
    [MONITORING_PAUSE]: true,
    [MONITORING_DELETE]: true,
    [MONITORING_QUERY_MANUAL]: true,
  },
  CLIENTE_EMPRESA: {
    [MONITORING_READ]: false,
    [MONITORING_CREATE]: false,
    [MONITORING_PAUSE]: false,
    [MONITORING_DELETE]: false,
    [MONITORING_QUERY_MANUAL]: false,
  },
}

describe("canPerformAction — ações de monitoramento", () => {
  for (const role of ALL_ROLES) {
    describe(`role: ${role}`, () => {
      it(`${MONITORING_READ}`, () => {
        expect(canPerformAction(role, MONITORING_READ)).toBe(MATRIX[role][MONITORING_READ])
      })
      it(`${MONITORING_CREATE}`, () => {
        expect(canPerformAction(role, MONITORING_CREATE)).toBe(MATRIX[role][MONITORING_CREATE])
      })
      it(`${MONITORING_PAUSE}`, () => {
        expect(canPerformAction(role, MONITORING_PAUSE)).toBe(MATRIX[role][MONITORING_PAUSE])
      })
      it(`${MONITORING_DELETE}`, () => {
        expect(canPerformAction(role, MONITORING_DELETE)).toBe(MATRIX[role][MONITORING_DELETE])
      })
      it(`${MONITORING_QUERY_MANUAL}`, () => {
        expect(canPerformAction(role, MONITORING_QUERY_MANUAL)).toBe(
          MATRIX[role][MONITORING_QUERY_MANUAL]
        )
      })
    })
  }
})

describe("canAccessPath — /cases/monitoring", () => {
  const paths = ["/cases/monitoring", "/cases/monitoring/123", "/cases/monitoring/123/detail"]

  const allowedRoles: UserRole[] = [
    "GESTOR_JURIDICO",
    "ADVOGADO_RESPONSAVEL",
    "ASSISTENTE_JURIDICO",
    "ADMIN_PLATAFORMA",
  ]
  const deniedRoles: UserRole[] = ["CLIENTE_EMPRESA"]

  for (const path of paths) {
    describe(`path: ${path}`, () => {
      for (const role of allowedRoles) {
        it(`permite ${role}`, () => {
          expect(canAccessPath(path, role, "VALIDA")).toBe(true)
          expect(canAccessPath(path, role, "PENDENTE")).toBe(true)
          expect(canAccessPath(path, role, "INVALIDA")).toBe(true)
        })
      }

      for (const role of deniedRoles) {
        it(`bloqueia ${role}`, () => {
          expect(canAccessPath(path, role, "VALIDA")).toBe(false)
        })
      }
    })
  }

  it("não afeta outras rotas (rotas desconhecidas são livres)", () => {
    expect(canAccessPath("/cases/processes", "CLIENTE_EMPRESA", "VALIDA")).toBe(true)
  })

  it("não afeta rota /cases/admin (ainda exige ADMIN_PLATAFORMA)", () => {
    expect(canAccessPath("/cases/admin", "GESTOR_JURIDICO", "VALIDA")).toBe(false)
    expect(canAccessPath("/cases/admin", "ADMIN_PLATAFORMA", "VALIDA")).toBe(true)
  })
})
