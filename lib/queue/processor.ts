import { db } from "@/lib/db"
import type { JobRecord } from "./types"

const MAX_ATTEMPTS = 3

/**
 * Reivindica o próximo job pendente da fila (ordenado por prioridade e data).
 * Marca como RUNNING atomicamente para evitar processamento duplo.
 * Retorna null se não houver jobs pendentes prontos para execução.
 */
export async function claimNextJob(): Promise<JobRecord | null> {
  return db.$transaction(async (tx) => {
    const job = await tx.monitoringJob.findFirst({
      where: {
        status: "PENDING",
        scheduledAt: { lte: new Date() },
        attempts: { lt: MAX_ATTEMPTS },
      },
      orderBy: [{ priority: "desc" }, { scheduledAt: "asc" }],
    })

    if (!job) return null

    return tx.monitoringJob.update({
      where: { id: job.id },
      data: {
        status: "RUNNING",
        startedAt: new Date(),
        attempts: { increment: 1 },
      },
    })
  })
}

/**
 * Marca um job como concluído com sucesso.
 */
export async function completeJob(jobId: string): Promise<void> {
  await db.monitoringJob.update({
    where: { id: jobId },
    data: { status: "DONE", finishedAt: new Date() },
  })
}

/**
 * Marca um job como falho.
 * Se ainda houver tentativas disponíveis, volta para PENDING com backoff exponencial.
 * Caso contrário, marca como FAILED definitivamente.
 */
export async function failJob(jobId: string, errorMessage: string): Promise<void> {
  const job = await db.monitoringJob.findUniqueOrThrow({ where: { id: jobId } })

  if (job.attempts < MAX_ATTEMPTS) {
    // Backoff exponencial: 1min, 2min, 4min
    const delayMs = Math.pow(2, job.attempts - 1) * 60 * 1000
    await db.monitoringJob.update({
      where: { id: jobId },
      data: {
        status: "PENDING",
        error: errorMessage,
        scheduledAt: new Date(Date.now() + delayMs),
      },
    })
  } else {
    await db.monitoringJob.update({
      where: { id: jobId },
      data: { status: "FAILED", finishedAt: new Date(), error: errorMessage },
    })
  }
}

/**
 * Retorna jobs RUNNING há mais de 10 minutos (travados / órfãos).
 * Esses jobs devem ser reprocessados ou marcados como falhos pelo scheduler.
 */
export async function findStalledJobs(): Promise<JobRecord[]> {
  const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000)
  return db.monitoringJob.findMany({
    where: {
      status: "RUNNING",
      startedAt: { lte: tenMinutesAgo },
    },
  })
}
