import { describe, it, expect, beforeEach, afterAll, beforeAll } from "vitest"
import { db } from "@/lib/db"
import {
  createEntity,
  listEntities,
  pauseEntity,
  resumeEntity,
  deleteEntity,
  getEntityDetail,
  EntityServiceError,
} from "@/lib/services/monitoring/entity.service"

const VALID_KEY = "0000000000000000000000000000000000000000000000000000000000000000"

// CPFs com dígitos verificadores corretos
const CPF_VALID_1 = "529.982.247-25"
const CPF_VALID_2 = "111.444.777-35"
const OAB_VALID_1 = "123456/SP"

const ACCOUNT_A = "test-entity-svc-account-a"
const ACCOUNT_B = "test-entity-svc-account-b"
const USER_ID = "user-entity-svc-test"

beforeAll(() => {
  process.env.ENCRYPTION_KEY = VALID_KEY
})

/** Remove todos os registros das contas de teste, sem usar filtros de relação. */
async function cleanAccount(accountId: string) {
  const entities = await db.monitoredEntity.findMany({
    where: { accountId },
    select: { id: true },
  })
  const ids = entities.map((e: { id: string }) => e.id)
  if (ids.length > 0) {
    await db.monitoringJob.deleteMany({ where: { entityId: { in: ids } } })
    await db.monitoringAlert.deleteMany({ where: { entityId: { in: ids } } })
    await db.queryHistory.deleteMany({ where: { entityId: { in: ids } } })
    await db.knownProcess.deleteMany({ where: { entityId: { in: ids } } })
  }
  await db.monitoredEntity.deleteMany({ where: { accountId } })
}

beforeEach(async () => {
  await cleanAccount(ACCOUNT_A)
  await cleanAccount(ACCOUNT_B)
})

afterAll(async () => {
  await cleanAccount(ACCOUNT_A)
  await cleanAccount(ACCOUNT_B)
  await db.$disconnect()
})

// ─── createEntity ─────────────────────────────────────────────────────────────

describe("createEntity", () => {
  it("cria entidade com CPF válido", async () => {
    const entity = await createEntity({
      accountId: ACCOUNT_A,
      type: "CPF",
      rawIdentifier: CPF_VALID_1,
      createdBy: USER_ID,
    })

    expect(entity.id).toBeDefined()
    expect(entity.type).toBe("CPF")
    expect(entity.status).toBe("PENDING_FIRST_QUERY")
    expect(entity.maskedIdentifier).toMatch(/^\*{3}\.\d{3}\.\d{3}-\*{2}$/)
    expect(entity.accountId).toBe(ACCOUNT_A)
  })

  it("cria entidade com OAB válida", async () => {
    const entity = await createEntity({
      accountId: ACCOUNT_A,
      type: "OAB",
      rawIdentifier: OAB_VALID_1,
      label: "Dr. Teste",
      createdBy: USER_ID,
    })

    expect(entity.type).toBe("OAB")
    expect(entity.label).toBe("Dr. Teste")
    expect(entity.maskedIdentifier).toContain("/SP")
  })

  it("enfileira job inicial ao criar entidade", async () => {
    const entity = await createEntity({
      accountId: ACCOUNT_A,
      type: "CPF",
      rawIdentifier: CPF_VALID_1,
      createdBy: USER_ID,
    })

    const jobs = await db.monitoringJob.findMany({ where: { entityId: entity.id } })
    expect(jobs).toHaveLength(1)
    expect(jobs[0].status).toBe("PENDING")
  })

  it("rejeita CPF inválido", async () => {
    await expect(
      createEntity({
        accountId: ACCOUNT_A,
        type: "CPF",
        rawIdentifier: "111.111.111-11",
        createdBy: USER_ID,
      }),
    ).rejects.toThrow(EntityServiceError)

    await expect(
      createEntity({
        accountId: ACCOUNT_A,
        type: "CPF",
        rawIdentifier: "000.000.000-00",
        createdBy: USER_ID,
      }),
    ).rejects.toMatchObject({ code: "INVALID_IDENTIFIER" })
  })

  it("rejeita OAB com UF inexistente", async () => {
    await expect(
      createEntity({
        accountId: ACCOUNT_A,
        type: "OAB",
        rawIdentifier: "12345/XX",
        createdBy: USER_ID,
      }),
    ).rejects.toMatchObject({ code: "INVALID_IDENTIFIER" })
  })

  it("rejeita duplicata na mesma conta", async () => {
    await createEntity({
      accountId: ACCOUNT_A,
      type: "CPF",
      rawIdentifier: CPF_VALID_1,
      createdBy: USER_ID,
    })

    await expect(
      createEntity({
        accountId: ACCOUNT_A,
        type: "CPF",
        rawIdentifier: CPF_VALID_1,
        createdBy: USER_ID,
      }),
    ).rejects.toMatchObject({ code: "DUPLICATE" })
  })

  it("permite o mesmo CPF em contas diferentes", async () => {
    const a = await createEntity({
      accountId: ACCOUNT_A,
      type: "CPF",
      rawIdentifier: CPF_VALID_1,
      createdBy: USER_ID,
    })
    const b = await createEntity({
      accountId: ACCOUNT_B,
      type: "CPF",
      rawIdentifier: CPF_VALID_1,
      createdBy: USER_ID,
    })

    expect(a.id).not.toBe(b.id)
  })

  it("rejeita quando o limite do plano é atingido", async () => {
    const prev = process.env.MAX_MONITORED_ENTITIES
    process.env.MAX_MONITORED_ENTITIES = "2"
    try {
      await createEntity({
        accountId: ACCOUNT_A,
        type: "CPF",
        rawIdentifier: CPF_VALID_1,
        createdBy: USER_ID,
      })
      await createEntity({
        accountId: ACCOUNT_A,
        type: "OAB",
        rawIdentifier: OAB_VALID_1,
        createdBy: USER_ID,
      })
      await expect(
        createEntity({
          accountId: ACCOUNT_A,
          type: "CPF",
          rawIdentifier: CPF_VALID_2,
          createdBy: USER_ID,
        }),
      ).rejects.toMatchObject({ code: "PLAN_LIMIT_REACHED" })
    } finally {
      if (prev === undefined) delete process.env.MAX_MONITORED_ENTITIES
      else process.env.MAX_MONITORED_ENTITIES = prev
    }
  })
})

// ─── listEntities ─────────────────────────────────────────────────────────────

describe("listEntities", () => {
  beforeEach(async () => {
    await createEntity({ accountId: ACCOUNT_A, type: "CPF", rawIdentifier: CPF_VALID_1, createdBy: USER_ID })
    await createEntity({ accountId: ACCOUNT_A, type: "OAB", rawIdentifier: OAB_VALID_1, createdBy: USER_ID })
  })

  it("lista entidades com identificadores mascarados", async () => {
    const result = await listEntities(ACCOUNT_A)

    expect(result.total).toBe(2)
    expect(result.data).toHaveLength(2)
    // Identificador original não deve aparecer
    for (const e of result.data) {
      expect(e.maskedIdentifier).toBeDefined()
      expect(e.maskedIdentifier).not.toBe(CPF_VALID_1)
    }
  })

  it("filtra por tipo", async () => {
    const result = await listEntities(ACCOUNT_A, { type: "CPF" })
    expect(result.total).toBe(1)
    expect(result.data[0].type).toBe("CPF")
  })

  it("não expõe entidades de outras contas", async () => {
    const result = await listEntities(ACCOUNT_B)
    expect(result.total).toBe(0)
  })

  it("retorna estrutura de paginação correta", async () => {
    const result = await listEntities(ACCOUNT_A, {}, 1)
    expect(result.page).toBe(1)
    expect(result.pages).toBeGreaterThanOrEqual(1)
    expect(result.total).toBe(2)
  })
})

// ─── pauseEntity ──────────────────────────────────────────────────────────────

describe("pauseEntity", () => {
  it("muda status para PAUSED", async () => {
    const entity = await createEntity({
      accountId: ACCOUNT_A,
      type: "CPF",
      rawIdentifier: CPF_VALID_1,
      createdBy: USER_ID,
    })

    const paused = await pauseEntity(entity.id, ACCOUNT_A)
    expect(paused.status).toBe("PAUSED")
  })

  it("lança NOT_FOUND para entidade de outra conta", async () => {
    const entity = await createEntity({
      accountId: ACCOUNT_A,
      type: "CPF",
      rawIdentifier: CPF_VALID_1,
      createdBy: USER_ID,
    })

    await expect(pauseEntity(entity.id, ACCOUNT_B)).rejects.toMatchObject({ code: "NOT_FOUND" })
  })
})

// ─── resumeEntity ─────────────────────────────────────────────────────────────

describe("resumeEntity", () => {
  it("muda status para ACTIVE e reenfileira job", async () => {
    const entity = await createEntity({
      accountId: ACCOUNT_A,
      type: "CPF",
      rawIdentifier: CPF_VALID_1,
      createdBy: USER_ID,
    })
    await pauseEntity(entity.id, ACCOUNT_A)

    // Limpa jobs para contar apenas o reenfileirado
    await db.monitoringJob.deleteMany({ where: { entityId: entity.id } })

    const resumed = await resumeEntity(entity.id, ACCOUNT_A)
    expect(resumed.status).toBe("ACTIVE")

    const jobs = await db.monitoringJob.findMany({ where: { entityId: entity.id } })
    expect(jobs.length).toBeGreaterThan(0)
  })
})

// ─── deleteEntity ─────────────────────────────────────────────────────────────

describe("deleteEntity", () => {
  it("exclui entidade e faz cascade em jobs", async () => {
    const entity = await createEntity({
      accountId: ACCOUNT_A,
      type: "OAB",
      rawIdentifier: OAB_VALID_1,
      createdBy: USER_ID,
    })

    await deleteEntity(entity.id, ACCOUNT_A)

    const found = await db.monitoredEntity.findUnique({ where: { id: entity.id } })
    expect(found).toBeNull()

    const jobs = await db.monitoringJob.findMany({ where: { entityId: entity.id } })
    expect(jobs).toHaveLength(0)
  })

  it("lança NOT_FOUND ao excluir de outra conta", async () => {
    const entity = await createEntity({
      accountId: ACCOUNT_A,
      type: "OAB",
      rawIdentifier: OAB_VALID_1,
      createdBy: USER_ID,
    })

    await expect(deleteEntity(entity.id, ACCOUNT_B)).rejects.toMatchObject({ code: "NOT_FOUND" })
  })
})

// ─── getEntityDetail ──────────────────────────────────────────────────────────

describe("getEntityDetail", () => {
  it("retorna entidade com histórico e alertas pendentes", async () => {
    const entity = await createEntity({
      accountId: ACCOUNT_A,
      type: "CPF",
      rawIdentifier: CPF_VALID_1,
      createdBy: USER_ID,
    })

    await db.queryHistory.create({
      data: { entityId: entity.id, status: "SUCCESS", processesFound: 1 },
    })
    await db.monitoringAlert.create({
      data: { entityId: entity.id, type: "NEW_PROCESS", cnjNumber: "0001234-12.2024.5.15.0001" },
    })

    const detail = await getEntityDetail(entity.id, ACCOUNT_A)

    expect(detail.id).toBe(entity.id)
    expect(detail.queryHistory).toHaveLength(1)
    expect(detail.pendingAlerts).toHaveLength(1)
    expect(detail.maskedIdentifier).toMatch(/^\*{3}\.\d{3}\.\d{3}-\*{2}$/)
  })

  it("lança NOT_FOUND para entidade de outra conta", async () => {
    const entity = await createEntity({
      accountId: ACCOUNT_A,
      type: "CPF",
      rawIdentifier: CPF_VALID_1,
      createdBy: USER_ID,
    })

    await expect(getEntityDetail(entity.id, ACCOUNT_B)).rejects.toMatchObject({
      code: "NOT_FOUND",
    })
  })
})
