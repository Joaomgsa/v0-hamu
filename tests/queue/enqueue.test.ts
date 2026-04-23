import { describe, it, expect, beforeEach, afterAll } from "vitest"
import { db } from "@/lib/db"
import { enqueueMonitoringJob } from "@/lib/queue/enqueue"

const accountId = "test-account-enqueue"
let entityId: string

beforeEach(async () => {
  // Limpa estado
  await db.monitoringJob.deleteMany({ where: { entity: { accountId } } })
  await db.monitoredEntity.deleteMany({ where: { accountId } })

  const entity = await db.monitoredEntity.create({
    data: {
      accountId,
      type: "CPF",
      identifier: `encrypted-enqueue-${Date.now()}`,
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

describe("enqueueMonitoringJob", () => {
  it("cria job PENDING com defaults", async () => {
    const job = await enqueueMonitoringJob(entityId)

    expect(job.entityId).toBe(entityId)
    expect(job.status).toBe("PENDING")
    expect(job.type).toBe("SCHEDULED")
    expect(job.priority).toBe(0)
    expect(job.attempts).toBe(0)
  })

  it("cria job MANUAL quando priority > 0", async () => {
    const job = await enqueueMonitoringJob(entityId, { priority: 10 })

    expect(job.type).toBe("MANUAL")
    expect(job.priority).toBe(10)
  })

  it("não cria duplicata se já existe job PENDING", async () => {
    const job1 = await enqueueMonitoringJob(entityId)
    const job2 = await enqueueMonitoringJob(entityId)

    expect(job1.id).toBe(job2.id)

    const count = await db.monitoringJob.count({ where: { entityId } })
    expect(count).toBe(1)
  })

  it("eleva prioridade do job existente quando consulta manual chega", async () => {
    const jobScheduled = await enqueueMonitoringJob(entityId, { priority: 0 })
    expect(jobScheduled.type).toBe("SCHEDULED")

    const jobManual = await enqueueMonitoringJob(entityId, { priority: 10 })

    expect(jobManual.id).toBe(jobScheduled.id)
    expect(jobManual.priority).toBe(10)
    expect(jobManual.type).toBe("MANUAL")
  })

  it("não rebaixa prioridade se job existente já tem prioridade maior", async () => {
    await enqueueMonitoringJob(entityId, { priority: 10 })
    const job2 = await enqueueMonitoringJob(entityId, { priority: 5 })

    expect(job2.priority).toBe(10)
  })

  it("respeita scheduledAt futuro", async () => {
    const future = new Date(Date.now() + 60_000)
    const job = await enqueueMonitoringJob(entityId, { scheduledAt: future })

    expect(job.scheduledAt.getTime()).toBeCloseTo(future.getTime(), -2)
  })
})
