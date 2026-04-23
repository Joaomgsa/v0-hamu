import { describe, it, expect, beforeEach, afterAll } from "vitest"
import { db } from "@/lib/db"
import { claimNextJob, completeJob, failJob, findStalledJobs } from "@/lib/queue/processor"

const accountId = "test-account-processor"
let entityId: string

beforeEach(async () => {
  await db.monitoringJob.deleteMany({ where: { entity: { accountId } } })
  await db.monitoredEntity.deleteMany({ where: { accountId } })

  const entity = await db.monitoredEntity.create({
    data: {
      accountId,
      type: "OAB",
      identifier: `encrypted-proc-${Date.now()}`,
      createdBy: "user-test",
    },
  })
  entityId = entity.id
})

afterAll(async () => {
  await db.monitoringJob.deleteMany({ where: { entity: { accountId } } })
  await db.monitoredEntity.deleteMany({ where: { accountId } })
  await db.$disconnect()
})

describe("claimNextJob", () => {
  it("retorna null quando fila está vazia", async () => {
    const job = await claimNextJob()
    expect(job).toBeNull()
  })

  it("reivindica o job e muda status para RUNNING", async () => {
    await db.monitoringJob.create({ data: { entityId } })

    const job = await claimNextJob()

    expect(job).not.toBeNull()
    expect(job!.status).toBe("RUNNING")
    expect(job!.startedAt).toBeInstanceOf(Date)
    expect(job!.attempts).toBe(1)
  })

  it("não reivindica job agendado para o futuro", async () => {
    const future = new Date(Date.now() + 60_000)
    await db.monitoringJob.create({ data: { entityId, scheduledAt: future } })

    const job = await claimNextJob()
    expect(job).toBeNull()
  })

  it("prioriza job com maior priority", async () => {
    const entity2 = await db.monitoredEntity.create({
      data: {
        accountId,
        type: "CPF",
        identifier: `encrypted-p2-${Date.now()}`,
        createdBy: "user-test",
      },
    })

    await db.monitoringJob.create({ data: { entityId, priority: 0 } })
    const highPriority = await db.monitoringJob.create({
      data: { entityId: entity2.id, priority: 10 },
    })

    const claimed = await claimNextJob()
    expect(claimed!.id).toBe(highPriority.id)
  })
})

describe("completeJob", () => {
  it("marca job como DONE com finishedAt", async () => {
    const created = await db.monitoringJob.create({ data: { entityId } })
    await db.monitoringJob.update({
      where: { id: created.id },
      data: { status: "RUNNING", startedAt: new Date() },
    })

    await completeJob(created.id)

    const updated = await db.monitoringJob.findUnique({ where: { id: created.id } })
    expect(updated!.status).toBe("DONE")
    expect(updated!.finishedAt).toBeInstanceOf(Date)
  })
})

describe("failJob", () => {
  it("volta para PENDING com backoff se tentativas restantes", async () => {
    const created = await db.monitoringJob.create({
      data: { entityId, status: "RUNNING", startedAt: new Date(), attempts: 1 },
    })

    await failJob(created.id, "timeout do tribunal")

    const updated = await db.monitoringJob.findUnique({ where: { id: created.id } })
    expect(updated!.status).toBe("PENDING")
    expect(updated!.error).toBe("timeout do tribunal")
    // Backoff: 2^(1-1) * 60s = 60s → scheduledAt deve ser no futuro
    expect(updated!.scheduledAt.getTime()).toBeGreaterThan(Date.now())
  })

  it("marca como FAILED após MAX_ATTEMPTS", async () => {
    const created = await db.monitoringJob.create({
      data: { entityId, status: "RUNNING", startedAt: new Date(), attempts: 3 },
    })

    await failJob(created.id, "erro definitivo")

    const updated = await db.monitoringJob.findUnique({ where: { id: created.id } })
    expect(updated!.status).toBe("FAILED")
    expect(updated!.finishedAt).toBeInstanceOf(Date)
  })
})

describe("findStalledJobs", () => {
  it("retorna jobs RUNNING há mais de 10 minutos", async () => {
    const elevenMinutesAgo = new Date(Date.now() - 11 * 60 * 1000)
    await db.monitoringJob.create({
      data: { entityId, status: "RUNNING", startedAt: elevenMinutesAgo },
    })

    const stalled = await findStalledJobs()
    const isPresent = stalled.some((j) => j.entityId === entityId)
    expect(isPresent).toBe(true)
  })

  it("não retorna jobs RUNNING recentes", async () => {
    await db.monitoringJob.create({
      data: { entityId, status: "RUNNING", startedAt: new Date() },
    })

    const stalled = await findStalledJobs()
    const isPresent = stalled.some((j) => j.entityId === entityId)
    expect(isPresent).toBe(false)
  })
})
