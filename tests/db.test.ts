import { describe, it, expect, afterAll, beforeEach } from "vitest"
import { db } from "@/lib/db"

afterAll(async () => {
  await db.$disconnect()
})

describe("Conexão com banco de dados", () => {
  it("conecta sem erros", async () => {
    await expect(db.$connect()).resolves.not.toThrow()
  })

  it("acessa o modelo MonitoredEntity", async () => {
    const count = await db.monitoredEntity.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  it("acessa o modelo MonitoringJob", async () => {
    const count = await db.monitoringJob.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })

  it("acessa o modelo MonitoringAlert", async () => {
    const count = await db.monitoringAlert.count()
    expect(count).toBeGreaterThanOrEqual(0)
  })
})

describe("Operações CRUD em MonitoredEntity", () => {
  const accountId = "test-account-db"

  beforeEach(async () => {
    await db.monitoredEntity.deleteMany({ where: { accountId } })
  })

  afterAll(async () => {
    await db.monitoredEntity.deleteMany({ where: { accountId } })
  })

  it("cria uma entidade CPF", async () => {
    const entity = await db.monitoredEntity.create({
      data: {
        accountId,
        type: "CPF",
        identifier: "encrypted-cpf-abc123",
        label: "Teste CPF",
        createdBy: "user-1",
      },
    })

    expect(entity.id).toBeDefined()
    expect(entity.type).toBe("CPF")
    expect(entity.status).toBe("PENDING_FIRST_QUERY")
    expect(entity.createdAt).toBeInstanceOf(Date)
  })

  it("cria uma entidade OAB", async () => {
    const entity = await db.monitoredEntity.create({
      data: {
        accountId,
        type: "OAB",
        identifier: "encrypted-oab-xyz789",
        label: "Dr. Teste",
        createdBy: "user-2",
      },
    })

    expect(entity.type).toBe("OAB")
    expect(entity.status).toBe("PENDING_FIRST_QUERY")
  })

  it("rejeita identifier duplicado na mesma conta", async () => {
    await db.monitoredEntity.create({
      data: {
        accountId,
        type: "CPF",
        identifier: "encrypted-dup-123",
        createdBy: "user-1",
      },
    })

    await expect(
      db.monitoredEntity.create({
        data: {
          accountId,
          type: "CPF",
          identifier: "encrypted-dup-123",
          createdBy: "user-1",
        },
      }),
    ).rejects.toThrow()
  })

  it("permite mesmo identifier em contas diferentes", async () => {
    await db.monitoredEntity.create({
      data: {
        accountId: "account-A",
        type: "CPF",
        identifier: "encrypted-shared-456",
        createdBy: "user-1",
      },
    })

    const entity2 = await db.monitoredEntity.create({
      data: {
        accountId: "account-B",
        type: "CPF",
        identifier: "encrypted-shared-456",
        createdBy: "user-2",
      },
    })

    expect(entity2.accountId).toBe("account-B")

    // Limpeza
    await db.monitoredEntity.deleteMany({ where: { identifier: "encrypted-shared-456" } })
  })

  it("atualiza status da entidade", async () => {
    const entity = await db.monitoredEntity.create({
      data: {
        accountId,
        type: "CPF",
        identifier: "encrypted-update-789",
        createdBy: "user-1",
      },
    })

    const updated = await db.monitoredEntity.update({
      where: { id: entity.id },
      data: { status: "ACTIVE" },
    })

    expect(updated.status).toBe("ACTIVE")
  })

  it("exclui entidade e cascateia jobs", async () => {
    const entity = await db.monitoredEntity.create({
      data: {
        accountId,
        type: "OAB",
        identifier: "encrypted-delete-101",
        createdBy: "user-1",
      },
    })

    await db.monitoringJob.create({
      data: { entityId: entity.id },
    })

    await db.monitoredEntity.delete({ where: { id: entity.id } })

    const jobs = await db.monitoringJob.findMany({ where: { entityId: entity.id } })
    expect(jobs).toHaveLength(0)
  })
})
