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

import { GET as getEntities, POST as postEntity } from "@/app/api/monitoring/entities/route"
import { GET as getEntity, DELETE as deleteEntity } from "@/app/api/monitoring/entities/[id]/route"
import { POST as pauseEntity } from "@/app/api/monitoring/entities/[id]/pause/route"
import { POST as resumeEntity } from "@/app/api/monitoring/entities/[id]/resume/route"
import { POST as queryEntity } from "@/app/api/monitoring/entities/[id]/query/route"

// ─── Helpers ──────────────────────────────────────────────────────────────────

const VALID_KEY = "0000000000000000000000000000000000000000000000000000000000000000"
const ACCOUNT_ID = "api-test-entities-account"

const CPF_VALID = "529.982.247-25"
const OAB_VALID = "123456/SP"

function makeRequest(method: string, url: string, body?: unknown): Request {
  return new Request(`http://localhost:3000${url}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })
}

function makeParams(id: string) {
  return { params: Promise.resolve({ id }) }
}

async function cleanAccount() {
  await db.monitoringJob.deleteMany({ where: { entity: { accountId: ACCOUNT_ID } } })
  await db.monitoringAlert.deleteMany({ where: { entity: { accountId: ACCOUNT_ID } } })
  await db.queryHistory.deleteMany({ where: { entity: { accountId: ACCOUNT_ID } } })
  await db.knownProcess.deleteMany({ where: { entity: { accountId: ACCOUNT_ID } } })
  await db.monitoredEntity.deleteMany({ where: { accountId: ACCOUNT_ID } })
}

beforeAll(() => {
  process.env.ENCRYPTION_KEY = VALID_KEY
})

beforeEach(async () => {
  await cleanAccount()
  // Sessão padrão: GESTOR_JURIDICO (tem todas as permissões)
  mockSession.value = {
    user: {
      id: ACCOUNT_ID,
      role: "GESTOR_JURIDICO",
      oabStatus: "NAO_APLICAVEL",
    },
  }
})

afterAll(async () => {
  await cleanAccount()
  await db.$disconnect()
})

// ─── GET /monitoring/entities ─────────────────────────────────────────────────

describe("GET /monitoring/entities", () => {
  it("retorna 401 sem sessão", async () => {
    mockSession.value = null
    const res = await getEntities(makeRequest("GET", "/api/monitoring/entities"))
    expect(res.status).toBe(401)
    const json = await res.json()
    expect(json.ok).toBe(false)
  })

  it("retorna 403 para CLIENTE_EMPRESA", async () => {
    mockSession.value = { user: { id: ACCOUNT_ID, role: "CLIENTE_EMPRESA", oabStatus: "NAO_APLICAVEL" } }
    const res = await getEntities(makeRequest("GET", "/api/monitoring/entities"))
    expect(res.status).toBe(403)
  })

  it("retorna lista vazia para conta sem entidades", async () => {
    const res = await getEntities(makeRequest("GET", "/api/monitoring/entities"))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data.total).toBe(0)
    expect(json.data.data).toHaveLength(0)
  })

  it("retorna entidades paginadas com identificadores mascarados", async () => {
    // Cria entidade diretamente no DB para o teste
    const enc = await import("@/lib/crypto")
    await db.monitoredEntity.create({
      data: {
        accountId: ACCOUNT_ID,
        type: "CPF",
        identifier: enc.encrypt(CPF_VALID),
        identifierHash: enc.hashIdentifier(CPF_VALID),
        createdBy: ACCOUNT_ID,
      },
    })

    const res = await getEntities(makeRequest("GET", "/api/monitoring/entities"))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.total).toBe(1)
    expect(json.data.data[0].maskedIdentifier).toMatch(/^\*{3}\.\d{3}\.\d{3}-\*{2}$/)
  })

  it("filtra por tipo via query param", async () => {
    const enc = await import("@/lib/crypto")
    await db.monitoredEntity.create({
      data: {
        accountId: ACCOUNT_ID,
        type: "CPF",
        identifier: enc.encrypt(CPF_VALID),
        identifierHash: enc.hashIdentifier(CPF_VALID),
        createdBy: ACCOUNT_ID,
      },
    })

    const res = await getEntities(makeRequest("GET", "/api/monitoring/entities?type=OAB"))
    const json = await res.json()
    expect(json.data.total).toBe(0)
  })
})

// ─── POST /monitoring/entities ────────────────────────────────────────────────

describe("POST /monitoring/entities", () => {
  it("retorna 401 sem sessão", async () => {
    mockSession.value = null
    const res = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    expect(res.status).toBe(401)
  })

  it("retorna 403 para ASSISTENTE_JURIDICO (sem permissão de criar)", async () => {
    mockSession.value = { user: { id: ACCOUNT_ID, role: "ASSISTENTE_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    expect(res.status).toBe(403)
  })

  it("cria entidade com CPF válido", async () => {
    const res = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    expect(res.status).toBe(201)
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data.type).toBe("CPF")
    expect(json.data.maskedIdentifier).toMatch(/^\*{3}\.\d{3}\.\d{3}-\*{2}$/)
  })

  it("cria entidade com OAB válida", async () => {
    const res = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "OAB", identifier: OAB_VALID, label: "Dr. Teste" }))
    expect(res.status).toBe(201)
    const json = await res.json()
    expect(json.data.type).toBe("OAB")
    expect(json.data.label).toBe("Dr. Teste")
  })

  it("retorna 422 para CPF inválido", async () => {
    const res = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: "111.111.111-11" }))
    expect(res.status).toBe(422)
    const json = await res.json()
    expect(json.ok).toBe(false)
  })

  it("retorna 422 para OAB com UF inválida", async () => {
    const res = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "OAB", identifier: "12345/XX" }))
    expect(res.status).toBe(422)
  })

  it("retorna 422 para body sem campos obrigatórios", async () => {
    const res = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF" }))
    expect(res.status).toBe(422)
  })

  it("retorna 409 para duplicata", async () => {
    await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const res = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    expect(res.status).toBe(409)
    const json = await res.json()
    expect(json.ok).toBe(false)
  })

  it("retorna 422 ao atingir limite do plano", async () => {
    const original = process.env.MAX_MONITORED_ENTITIES
    process.env.MAX_MONITORED_ENTITIES = "1"
    try {
      await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
      const res = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "OAB", identifier: OAB_VALID }))
      expect(res.status).toBe(422)
      const json = await res.json()
      expect(json.ok).toBe(false)
    } finally {
      if (original === undefined) delete process.env.MAX_MONITORED_ENTITIES
      else process.env.MAX_MONITORED_ENTITIES = original
    }
  })
})

// ─── GET /monitoring/entities/:id ────────────────────────────────────────────

describe("GET /monitoring/entities/:id", () => {
  it("retorna 401 sem sessão", async () => {
    mockSession.value = null
    const res = await getEntity(makeRequest("GET", "/api/monitoring/entities/some-id"), makeParams("some-id"))
    expect(res.status).toBe(401)
  })

  it("retorna 404 para entidade inexistente", async () => {
    const res = await getEntity(makeRequest("GET", "/api/monitoring/entities/nonexistent"), makeParams("nonexistent"))
    expect(res.status).toBe(404)
  })

  it("retorna detalhe da entidade com histórico e alertas", async () => {
    const created = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const { data } = await created.json()

    const res = await getEntity(makeRequest("GET", `/api/monitoring/entities/${data.id}`), makeParams(data.id))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.id).toBe(data.id)
    expect(json.data.queryHistory).toBeDefined()
    expect(json.data.pendingAlerts).toBeDefined()
  })
})

// ─── DELETE /monitoring/entities/:id ─────────────────────────────────────────

describe("DELETE /monitoring/entities/:id", () => {
  it("retorna 403 para ASSISTENTE_JURIDICO", async () => {
    const created = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const { data } = await created.json()

    mockSession.value = { user: { id: ACCOUNT_ID, role: "ASSISTENTE_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await deleteEntity(makeRequest("DELETE", `/api/monitoring/entities/${data.id}`), makeParams(data.id))
    expect(res.status).toBe(403)
  })

  it("exclui entidade com sucesso", async () => {
    const created = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const { data } = await created.json()

    const res = await deleteEntity(makeRequest("DELETE", `/api/monitoring/entities/${data.id}`), makeParams(data.id))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.ok).toBe(true)

    // Confirma exclusão
    const found = await db.monitoredEntity.findUnique({ where: { id: data.id } })
    expect(found).toBeNull()
  })

  it("retorna 404 para entidade de outra conta", async () => {
    const created = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const { data } = await created.json()

    // Muda para outra conta
    mockSession.value = { user: { id: "other-account", role: "GESTOR_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await deleteEntity(makeRequest("DELETE", `/api/monitoring/entities/${data.id}`), makeParams(data.id))
    expect(res.status).toBe(404)
  })
})

// ─── POST /monitoring/entities/:id/pause ─────────────────────────────────────

describe("POST /monitoring/entities/:id/pause", () => {
  it("pausa entidade com sucesso", async () => {
    const created = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const { data } = await created.json()

    const res = await pauseEntity(makeRequest("POST", `/api/monitoring/entities/${data.id}/pause`), makeParams(data.id))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.status).toBe("PAUSED")
  })

  it("retorna 403 para ASSISTENTE_JURIDICO", async () => {
    const created = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const { data } = await created.json()

    mockSession.value = { user: { id: ACCOUNT_ID, role: "ASSISTENTE_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await pauseEntity(makeRequest("POST", `/api/monitoring/entities/${data.id}/pause`), makeParams(data.id))
    expect(res.status).toBe(403)
  })
})

// ─── POST /monitoring/entities/:id/resume ────────────────────────────────────

describe("POST /monitoring/entities/:id/resume", () => {
  it("retoma entidade pausada com sucesso", async () => {
    const created = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const { data } = await created.json()

    await pauseEntity(makeRequest("POST", `/api/monitoring/entities/${data.id}/pause`), makeParams(data.id))

    const res = await resumeEntity(makeRequest("POST", `/api/monitoring/entities/${data.id}/resume`), makeParams(data.id))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.status).toBe("ACTIVE")
  })
})

// ─── POST /monitoring/entities/:id/query ─────────────────────────────────────

describe("POST /monitoring/entities/:id/query", () => {
  it("enfileira consulta manual com prioridade alta", async () => {
    const created = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const { data } = await created.json()

    // Remove jobs existentes para isolar o teste
    await db.monitoringJob.deleteMany({ where: { entityId: data.id } })

    const res = await queryEntity(makeRequest("POST", `/api/monitoring/entities/${data.id}/query`), makeParams(data.id))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data.jobId).toBeDefined()

    const job = await db.monitoringJob.findUnique({ where: { id: json.data.jobId } })
    expect(job?.priority).toBe(10)
    expect(job?.type).toBe("MANUAL")
  })

  it("retorna 403 para ASSISTENTE_JURIDICO", async () => {
    const created = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const { data } = await created.json()

    mockSession.value = { user: { id: ACCOUNT_ID, role: "ASSISTENTE_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await queryEntity(makeRequest("POST", `/api/monitoring/entities/${data.id}/query`), makeParams(data.id))
    expect(res.status).toBe(403)
  })

  it("retorna 404 para entidade de outra conta", async () => {
    const created = await postEntity(makeRequest("POST", "/api/monitoring/entities", { type: "CPF", identifier: CPF_VALID }))
    const { data } = await created.json()

    mockSession.value = { user: { id: "other-account", role: "GESTOR_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await queryEntity(makeRequest("POST", `/api/monitoring/entities/${data.id}/query`), makeParams(data.id))
    expect(res.status).toBe(404)
  })
})
