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

import { GET as getProcesses, POST as postProcess } from "@/app/api/processes/route"
import {
  GET as getProcess,
  PATCH as patchProcess,
  DELETE as deleteProcess,
} from "@/app/api/processes/[id]/route"
import {
  GET as getMovements,
  POST as postMovement,
} from "@/app/api/processes/[id]/movements/route"

// ─── Helpers ──────────────────────────────────────────────────────────────────

const ACCOUNT_ID = "api-test-processes-account"
const VALID_CNJ_1 = "0001234-56.2024.5.15.0001"
const VALID_CNJ_2 = "0001235-41.2024.5.15.0001"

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
  const cases = await db.courtCase.findMany({
    where: { accountId: ACCOUNT_ID },
    select: { id: true },
  })
  const ids = cases.map((c: { id: string }) => c.id)
  if (ids.length > 0) {
    await db.processMovement.deleteMany({ where: { processId: { in: ids } } })
    await db.processDocument.deleteMany({ where: { processId: { in: ids } } })
  }
  await db.courtCase.deleteMany({ where: { accountId: ACCOUNT_ID } })
}

beforeAll(() => {
  // noop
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

// ─── GET /processes ───────────────────────────────────────────────────────────

describe("GET /processes", () => {
  it("retorna 401 sem sessão", async () => {
    mockSession.value = null
    const res = await getProcesses(makeRequest("GET", "/api/processes"))
    expect(res.status).toBe(401)
  })

  it("retorna 403 para role desconhecido (fail-closed)", async () => {
    mockSession.value = { user: { id: ACCOUNT_ID, role: "ROLE_INVALIDO" as never, oabStatus: "NAO_APLICAVEL" } }
    const res = await getProcesses(makeRequest("GET", "/api/processes"))
    expect(res.status).toBe(403)
  })

  it("CLIENTE_EMPRESA pode listar (tem PROCESS_READ)", async () => {
    mockSession.value = { user: { id: ACCOUNT_ID, role: "CLIENTE_EMPRESA", oabStatus: "NAO_APLICAVEL" } }
    const res = await getProcesses(makeRequest("GET", "/api/processes"))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data.data).toEqual([])
  })
})

// ─── POST /processes ──────────────────────────────────────────────────────────

describe("POST /processes", () => {
  it("retorna 422 para CNJ inválido", async () => {
    const res = await postProcess(
      makeRequest("POST", "/api/processes", {
        cnjNumber: "0001234-99.2024.5.15.0001",
        title: "Inválido",
        type: "OUTRO",
      }),
    )
    expect(res.status).toBe(422)
    const json = await res.json()
    expect(json.code).toBe("INVALID_CNJ")
  })

  it("retorna 409 para CNJ duplicado", async () => {
    await postProcess(
      makeRequest("POST", "/api/processes", {
        cnjNumber: VALID_CNJ_1,
        title: "Primeiro",
        type: "OUTRO",
      }),
    )
    const res = await postProcess(
      makeRequest("POST", "/api/processes", {
        cnjNumber: VALID_CNJ_1,
        title: "Duplicado",
        type: "OUTRO",
      }),
    )
    expect(res.status).toBe(409)
    const json = await res.json()
    expect(json.code).toBe("DUPLICATE")
  })

  it("retorna 403 para ASSISTENTE_JURIDICO", async () => {
    mockSession.value = { user: { id: ACCOUNT_ID, role: "ASSISTENTE_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await postProcess(
      makeRequest("POST", "/api/processes", {
        cnjNumber: VALID_CNJ_1,
        title: "Teste",
        type: "OUTRO",
      }),
    )
    expect(res.status).toBe(403)
  })

  it("retorna 201 para criação válida", async () => {
    const res = await postProcess(
      makeRequest("POST", "/api/processes", {
        cnjNumber: VALID_CNJ_1,
        title: "Processo válido",
        type: "RECLAMACAO_TRABALHISTA",
        tribunal: "TRT-15",
      }),
    )
    expect(res.status).toBe(201)
    const json = await res.json()
    expect(json.ok).toBe(true)
    expect(json.data.cnjNumber).toBe(VALID_CNJ_1)
  })
})

// ─── PATCH /processes/:id ─────────────────────────────────────────────────────

describe("PATCH /processes/:id", () => {
  it("retorna 403 para ASSISTENTE_JURIDICO", async () => {
    const created = await postProcess(
      makeRequest("POST", "/api/processes", { cnjNumber: VALID_CNJ_1, title: "T", type: "OUTRO" }),
    )
    const { data } = await created.json()

    mockSession.value = { user: { id: ACCOUNT_ID, role: "ASSISTENTE_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await patchProcess(
      makeRequest("PATCH", `/api/processes/${data.id}`, { title: "Novo" }),
      makeParams(data.id),
    )
    expect(res.status).toBe(403)
  })

  it("retorna 404 para processo de outra conta", async () => {
    const created = await postProcess(
      makeRequest("POST", "/api/processes", { cnjNumber: VALID_CNJ_1, title: "T", type: "OUTRO" }),
    )
    const { data } = await created.json()

    mockSession.value = { user: { id: "outra-conta", role: "GESTOR_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await patchProcess(
      makeRequest("PATCH", `/api/processes/${data.id}`, { title: "Novo" }),
      makeParams(data.id),
    )
    expect(res.status).toBe(404)
  })

  it("retorna 200 para edição bem-sucedida", async () => {
    const created = await postProcess(
      makeRequest("POST", "/api/processes", { cnjNumber: VALID_CNJ_1, title: "Original", type: "OUTRO" }),
    )
    const { data } = await created.json()

    const res = await patchProcess(
      makeRequest("PATCH", `/api/processes/${data.id}`, { title: "Editado", tribunal: "TRT-2" }),
      makeParams(data.id),
    )
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.data.title).toBe("Editado")
    expect(json.data.tribunal).toBe("TRT-2")
  })
})

// ─── DELETE /processes/:id ────────────────────────────────────────────────────

describe("DELETE /processes/:id", () => {
  it("retorna 403 para ASSISTENTE_JURIDICO", async () => {
    const created = await postProcess(
      makeRequest("POST", "/api/processes", { cnjNumber: VALID_CNJ_1, title: "T", type: "OUTRO" }),
    )
    const { data } = await created.json()

    mockSession.value = { user: { id: ACCOUNT_ID, role: "ASSISTENTE_JURIDICO", oabStatus: "NAO_APLICAVEL" } }
    const res = await deleteProcess(makeRequest("DELETE", `/api/processes/${data.id}`), makeParams(data.id))
    expect(res.status).toBe(403)
  })

  it("retorna 200 e arquiva o processo", async () => {
    const created = await postProcess(
      makeRequest("POST", "/api/processes", { cnjNumber: VALID_CNJ_1, title: "T", type: "OUTRO" }),
    )
    const { data } = await created.json()

    const res = await deleteProcess(makeRequest("DELETE", `/api/processes/${data.id}`), makeParams(data.id))
    expect(res.status).toBe(200)

    const detail = await getProcess(makeRequest("GET", `/api/processes/${data.id}`), makeParams(data.id))
    const detailJson = await detail.json()
    expect(detailJson.data.status).toBe("ARQUIVADO")
  })
})

// ─── POST /processes/:id/movements ────────────────────────────────────────────

describe("POST /processes/:id/movements", () => {
  it("retorna 403 para CLIENTE_EMPRESA", async () => {
    const created = await postProcess(
      makeRequest("POST", "/api/processes", { cnjNumber: VALID_CNJ_1, title: "T", type: "OUTRO" }),
    )
    const { data } = await created.json()

    mockSession.value = { user: { id: ACCOUNT_ID, role: "CLIENTE_EMPRESA", oabStatus: "NAO_APLICAVEL" } }
    const res = await postMovement(
      makeRequest("POST", `/api/processes/${data.id}/movements`, {
        date: new Date().toISOString(),
        type: "Audiência",
        description: "Desc",
      }),
      makeParams(data.id),
    )
    expect(res.status).toBe(403)
  })

  it("retorna 201 para movimentação válida", async () => {
    const created = await postProcess(
      makeRequest("POST", "/api/processes", { cnjNumber: VALID_CNJ_1, title: "T", type: "OUTRO" }),
    )
    const { data } = await created.json()

    const res = await postMovement(
      makeRequest("POST", `/api/processes/${data.id}/movements`, {
        date: new Date().toISOString(),
        type: "Audiência",
        description: "Conciliação realizada",
      }),
      makeParams(data.id),
    )
    expect(res.status).toBe(201)
    const json = await res.json()
    expect(json.data.type).toBe("Audiência")
  })
})
