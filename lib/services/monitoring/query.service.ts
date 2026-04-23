import { db } from "@/lib/db"
import { decrypt } from "@/lib/crypto"
import { completeJob, failJob } from "@/lib/queue/processor"
import { queryByCPF, queryByOAB } from "./tribunal.service"
import { detectNewProcesses, detectNewMovements, notifyAlert } from "./alert.service"
import type { QueryHistory } from "@prisma/client"

/**
 * Orquestra a execução de um job de monitoramento já reivindicado (RUNNING).
 * Fluxo: consulta tribunal → detecta diff → salva histórico → atualiza status → notifica alertas.
 */
export async function executeQuery(jobId: string): Promise<void> {
  const job = await db.monitoringJob.findUniqueOrThrow({
    where: { id: jobId },
    include: { entity: true },
  })

  const entity = job.entity
  const plaintext = decrypt(entity.identifier)

  // Registra consulta em andamento
  const historyRecord = await db.queryHistory.create({
    data: { entityId: entity.id, status: "IN_PROGRESS" },
  })

  try {
    // Consulta o tribunal (stub MVP)
    const results =
      entity.type === "CPF" ? await queryByCPF(plaintext) : await queryByOAB(plaintext)

    // Detecta diferenças em relação ao baseline
    const processAlerts = await detectNewProcesses(entity.id, results)
    const movementAlerts = await detectNewMovements(entity.id, results)

    const totalMovements = results.reduce((acc, r) => acc + r.movements.length, 0)

    // Atualiza histórico com resultado
    await db.queryHistory.update({
      where: { id: historyRecord.id },
      data: {
        status: "SUCCESS",
        processesFound: results.length,
        movementsFound: totalMovements,
      },
    })

    // Atualiza status da entidade para ACTIVE
    await db.monitoredEntity.update({
      where: { id: entity.id },
      data: { status: "ACTIVE" },
    })

    // Notifica alertas gerados (e-mail + in-app)
    for (const alert of [...processAlerts, ...movementAlerts]) {
      await notifyAlert(alert.id)
    }

    await completeJob(jobId)
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error)

    await db.queryHistory.update({
      where: { id: historyRecord.id },
      data: { status: "FAILURE", errorMessage },
    })

    await db.monitoredEntity.update({
      where: { id: entity.id },
      data: { status: "QUERY_FAILED" },
    })

    await failJob(jobId, errorMessage)
  }
}

/**
 * Registra manualmente uma entrada no histórico de consultas.
 */
export async function recordQueryHistory(
  entityId: string,
  result: {
    status: "SUCCESS" | "FAILURE" | "IN_PROGRESS"
    processesFound?: number
    movementsFound?: number
    errorMessage?: string
  },
): Promise<QueryHistory> {
  return db.queryHistory.create({
    data: {
      entityId,
      status: result.status,
      processesFound: result.processesFound ?? 0,
      movementsFound: result.movementsFound ?? 0,
      errorMessage: result.errorMessage,
    },
  })
}

/**
 * Retorna as últimas 30 consultas de uma entidade.
 */
export async function getQueryHistory(entityId: string): Promise<QueryHistory[]> {
  return db.queryHistory.findMany({
    where: { entityId },
    orderBy: { executedAt: "desc" },
    take: 30,
  })
}
