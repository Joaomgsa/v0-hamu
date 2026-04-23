import { db } from "@/lib/db"
import type { EnqueueOptions, JobRecord } from "./types"

/**
 * Adiciona um job de monitoramento à fila.
 * Se já existir um job PENDING ou RUNNING para a mesma entidade,
 * retorna o job existente sem criar duplicata.
 */
export async function enqueueMonitoringJob(
  entityId: string,
  options: EnqueueOptions = {},
): Promise<JobRecord> {
  const { priority = 0, scheduledAt = new Date() } = options

  // Evita duplicatas: não enfileira se já houver job pendente/rodando
  const existing = await db.monitoringJob.findFirst({
    where: {
      entityId,
      status: { in: ["PENDING", "RUNNING"] },
    },
    orderBy: { priority: "desc" },
  })

  if (existing) {
    // Se o novo pedido é manual (prioridade maior), eleva a prioridade do job existente
    if (priority > existing.priority) {
      return db.monitoringJob.update({
        where: { id: existing.id },
        data: { priority, type: "MANUAL" },
      })
    }
    return existing
  }

  return db.monitoringJob.create({
    data: {
      entityId,
      type: priority > 0 ? "MANUAL" : "SCHEDULED",
      priority,
      scheduledAt,
    },
  })
}
