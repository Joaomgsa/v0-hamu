import { describe, it, expect, beforeAll, beforeEach, afterAll, vi } from "vitest"
import { db } from "@/lib/db"

// ─── Mocks de sessão ──────────────────────────────────────────────────────────

const mockSession = vi.hoisted(() => ({
  value: null as null | {
    user: { id: string; role: string; oabStatus: string; name?: string; email?: string }
  },
}))

vi.mock("@/auth", () => ({
  auth: () => Promise.resolve(mockSession.value),
}))

// ─── Importações das routes (após o mock) ────────────────────────────────────

import { GET as getAlerts } from "@/app/api/monitoring/alerts/route"
import { GET as getAlert } from "@/app/api/monitoring/alerts/[id]/route"
import { POST as markRead } from "@/app/api/monitoring/alerts/[id]/read/route"
import { GET as getHistory } from "@/app/api/monitoring/history/[entityId]/route"

// ─── Helpers ──────────────────────────────────────────────────────────────────

const VALID_KEY = "0000000000000000000000000000000000000000000000000000000000000000"
const ACCOUNT_ID = "api-test-alerts-account"

function makeRequest(method: string, url: string): Request {
  return new Request(`http://localhost:3000${url}`, { method })
}

async function cleanAccount() {
  await db.monitoringJob.deleteMany({ where: { entity: { accountId: ACCOUNT_ID } } })
  await db.monitoringAlert.deleteMany({ where: { entity: { accountId: ACCOUNT_ID } } })
  await db.queryHistory.deleteMany({ where: { entity: { accountId: ACCOUNT_ID } } })
  await db.knownProcess.deleteMany({ where: { entity: { accountId: ACCOUNT_ID } } })
  await db.monitoredEntity.deleteMany({ where: { accountId: ACCOUNT_ID } })
}

/** Cria uma entidade e retorna seu ID. */
async function createTestEntity() {
  const enc = await import("@/lib/crypto")
  const cpf = "529.982.247-25"
  const entity = await db.monitoredEntity.create({
    data: {
      accountId: ACCOUNT_ID,
      type: "CPF",
      identifier: enc.encrypt(cpf),
      identifierHash: enc.hashIdentifier(cpf),
      createdBy: ACCOUNT_ID,
    },
  })
  return entity
}

/** Cria um alerta de teste para uma entidade. */
async function createTestAlert(entityId: string) {
  return db.monitoringAlert.create({
    data: {
      entityId,
      type: "NEW_PROCESS",
      cnjNumber: "0001234-12.2024.5.15.0001",
      tribunal: "TRT-15",
    },
  })
}

beforeAll(() => {
  process.env.ENCRYPTION_KEY = VALID_KEY
})

beforeEach(async () => {
  await cleanAccount()
  mockSession.value = {
    user: { id: ACCOUNT_ID, role: "GESTOR_JURIDICO", oabStatus: "NAO_APLICAVEL" },
  }
})

afterAll(async () => {
  await cleanAccount()
  await db.$disconnect()
})

// ─── GET /monitoring/alerts ───────────────────────────────────────────────────

describe("GET /monitoring/alerts", () => {
  it("retorna 401 sem sessão", async () => {
    mockSession.value = null
    const res = await getAlerts(makeRequest("GET", "/api/monitoring/alerts"))
    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.ok).toBe(false)
  })

  it("retorna 403 para CLIENTE_EMPRESA", async () => {
    mockSession.value = { user: { id: ACCOUNT_ID, role: "CLIENTE_EMPRESA", oabStatus: "NAO_APLICAVEL" } }
    const res = await getAlerts(makeRequest("GET", "/api/monitoring/alerts"))
    expect(res.status).toBe(403)
  })

  it("retorna lista vazia quando não há alertas pendentes", async () => {
    const res = await getAlerts(makeRequest("GET", "/api/monitoring/alerts"))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data).toHaveLength(0)
  })

  it("retorna alertas não lidos da conta", async () => {
    const entity = await createTestEntity()
    await createTestAlert(entity.id)

    const res = await getAlerts(makeRequest("GET", "/api/monitoring/alerts"))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data).toHaveLength(1)
    expect(json.data[0].type).toBe("NEW_PROCESS")
  })

  it("não retorna alertas já lidos", async () => {
    const entity = await createTestEntity()
    const alert = await createTestAlert(entity.id)

    // Marca como lido diretamente no DB
    await db.monitoringAlert.update({ where: { id: alert.id }, data: { readAt: new Date() } })

    const res = await getAlerts(makeRequest("GET", "/api/monitoring/alerts"))
    const json = await res.json()
    expect(json.data).toHaveLength(0)
  })

  it("não retorna alertas de outra conta", async () => {
    // Alerta de outra conta
    const otherEntity = await db.monitoredEntity.create({
      data: {
        accountId: "other-account-alerts",
        type: "CPF",
        identifier: "enc-other",
        identifierHash: "hash-other",
        createdBy: "other-account-alerts",
      },
    })
    await db.monitoringAlert.create({
      data: { entityId: otherEntity.id, type: "NEW_PROCESS", cnjNumber: "0000001-00.2024.0.00.0000" },
    })

    const res = await getAlerts(makeRequest("GET", "/api/monitoring/alerts"))
    const json = await res.json()
    expect(json.data).toHaveLength(0)

    // Limpeza
    await db.monitoringAlert.deleteMany({ where: { entityId: otherEntity.id } })
    await db.monitoredEntity.delete({ where: { id: otherEntity.id } })
  })
})

// ─── GET /monitoring/alerts/:id ──────────────────────────────────────────────

describe("GET /monitoring/alerts/:id", () => {
  it("retorna 401 sem sessão", async () => {
    mockSession.value = null
    const res = await getAlert(makeRequest("GET", "/api/monitoring/alerts/some-id"), {
      params: Promise.resolve({ id: "some-id" }),
    })
    expect(res.status).toBe(401)
  })

  it("retorna 404 para alerta inexistente", async () => {
    const res = await getAlert(makeRequest("GET", "/api/monitoring/alerts/nonexistent"), {
      params: Promise.resolve({ id: "nonexistent" }),
    })
    expect(res.status).toBe(404)
  })

  it("retorna detalhe do alerta", async () => {
    const entity = await createTestEntity()
    const alert = await createTestAlert(entity.id)

    const res = await getAlert(makeRequest("GET", `/api/monitoring/alerts/${alert.id}`), {
      params: Promise.resolve({ id: alert.id }),
    })
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.id).toBe(alert.id)
    expect(json.data.cnjNumber).toBe("0001234-12.2024.5.15.0001")
  })

  it("retorna 404 para alerta de outra conta", async () => {
    const otherEntity = await db.monitoredEntity.create({
      data: {
        accountId: "other-account-detail",
        type: "CPF",
        identifier: "enc-other2",
        identifierHash: "hash-other2",
        createdBy: "other-account-detail",
      },
    })
    const otherAlert = await db.monitoringAlert.create({
      data: { entityId: otherEntity.id, type: "NEW_PROCESS", cnjNumber: "9999999-00.2024.0.00.0000" },
    })

    const res = await getAlert(makeRequest("GET", `/api/monitoring/alerts/${otherAlert.id}`), {
      params: Promise.resolve({ id: otherAlert.id }),
    })
    expect(res.status).toBe(404)

    // Limpeza
    await db.monitoringAlert.delete({ where: { id: otherAlert.id } })
    await db.monitoredEntity.delete({ where: { id: otherEntity.id } })
  })
})

// ─── POST /monitoring/alerts/:id/read ────────────────────────────────────────

describe("POST /monitoring/alerts/:id/read", () => {
  it("retorna 401 sem sessão", async () => {
    mockSession.value = null
    const res = await markRead(makeRequest("POST", "/api/monitoring/alerts/some-id/read"), {
      params: Promise.resolve({ id: "some-id" }),
    })
    expect(res.status).toBe(401)
  })

  it("marca alerta como lido", async () => {
    const entity = await createTestEntity()
    const alert = await createTestAlert(entity.id)
    expect(alert.readAt).toBeNull()

    const res = await markRead(makeRequest("POST", `/api/monitoring/alerts/${alert.id}/read`), {
      params: Promise.resolve({ id: alert.id }),
    })
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data.readAt).not.toBeNull()

    // Confirma no DB
    const updated = await db.monitoringAlert.findUnique({ where: { id: alert.id } })
    expect(updated?.readAt).not.toBeNull()
  })

  it("retorna 404 para alerta de outra conta", async () => {
    const otherEntity = await db.monitoredEntity.create({
      data: {
        accountId: "other-account-read",
        type: "CPF",
        identifier: "enc-read",
        identifierHash: "hash-read",
        createdBy: "other-account-read",
      },
    })
    const otherAlert = await db.monitoringAlert.create({
      data: { entityId: otherEntity.id, type: "NEW_PROCESS", cnjNumber: "1111111-00.2024.0.00.0000" },
    })

    const res = await markRead(makeRequest("POST", `/api/monitoring/alerts/${otherAlert.id}/read`), {
      params: Promise.resolve({ id: otherAlert.id }),
    })
    expect(res.status).toBe(404)

    // Limpeza
    await db.monitoringAlert.delete({ where: { id: otherAlert.id } })
    await db.monitoredEntity.delete({ where: { id: otherEntity.id } })
  })
})

// ─── GET /monitoring/history/:entityId ───────────────────────────────────────

describe("GET /monitoring/history/:entityId", () => {
  it("retorna 401 sem sessão", async () => {
    mockSession.value = null
    const res = await getHistory(makeRequest("GET", "/api/monitoring/history/some-id"), {
      params: Promise.resolve({ entityId: "some-id" }),
    })
    expect(res.status).toBe(401)
  })

  it("retorna 404 para entidade inexistente", async () => {
    const res = await getHistory(makeRequest("GET", "/api/monitoring/history/nonexistent"), {
      params: Promise.resolve({ entityId: "nonexistent" }),
    })
    expect(res.status).toBe(404)
  })

  it("retorna histórico de consultas da entidade", async () => {
    const entity = await createTestEntity()

    await db.queryHistory.create({
      data: { entityId: entity.id, status: "SUCCESS", processesFound: 2 },
    })
    await db.queryHistory.create({
      data: { entityId: entity.id, status: "FAILURE", errorMessage: "timeout" },
    })

    const res = await getHistory(makeRequest("GET", `/api/monitoring/history/${entity.id}`), {
      params: Promise.resolve({ entityId: entity.id }),
    })
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data).toHaveLength(2)
  })

  it("retorna 404 para entidade de outra conta", async () => {
    const entity = await createTestEntity()

    mockSession.value = { user: { id: "other-account", role: "GESTOR_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await getHistory(makeRequest("GET", `/api/monitoring/history/${entity.id}`), {
      params: Promise.resolve({ entityId: entity.id }),
    })
    expect(res.status).toBe(404)
  })
})
