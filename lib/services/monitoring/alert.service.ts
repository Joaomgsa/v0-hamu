import { createHash } from "crypto"
import { db } from "@/lib/db"
import { sendEmail } from "@/lib/email/client"
import type { MonitoringAlert } from "@prisma/client"
import type { TribunalResult, TribunalMovement } from "./tribunal.service"

// ─── Helpers internos ─────────────────────────────────────────────────────────

function buildMovementHash(movement: TribunalMovement): string {
  return createHash("sha256")
    .update(`${movement.date.toISOString()}|${movement.type}|${movement.content}`)
    .digest("hex")
}

// ─── Detecção de diferenças ───────────────────────────────────────────────────

/**
 * Compara resultados do tribunal com KnownProcess.
 * Gera um MonitoringAlert NEW_PROCESS para cada processo inédito.
 */
export async function detectNewProcesses(
  entityId: string,
  results: TribunalResult[],
): Promise<MonitoringAlert[]> {
  const newAlerts: MonitoringAlert[] = []

  for (const result of results) {
    const existing = await db.knownProcess.findUnique({
      where: { entityId_cnjNumber: { entityId, cnjNumber: result.cnjNumber } },
    })

    if (!existing) {
      await db.knownProcess.create({
        data: { entityId, cnjNumber: result.cnjNumber },
      })

      const alert = await db.monitoringAlert.create({
        data: {
          entityId,
          type: "NEW_PROCESS",
          cnjNumber: result.cnjNumber,
          tribunal: result.tribunal,
          vara: result.vara,
          distributionDate: result.distributionDate,
        },
      })
      newAlerts.push(alert)
    }
  }

  return newAlerts
}

/**
 * Compara movimentações do tribunal com KnownMovement (via hash SHA-256).
 * Gera um MonitoringAlert NEW_MOVEMENT para cada movimentação inédita.
 * Apenas analisa processos que já estão em KnownProcess.
 */
export async function detectNewMovements(
  entityId: string,
  results: TribunalResult[],
): Promise<MonitoringAlert[]> {
  const newAlerts: MonitoringAlert[] = []

  for (const result of results) {
    const knownProcess = await db.knownProcess.findUnique({
      where: { entityId_cnjNumber: { entityId, cnjNumber: result.cnjNumber } },
    })

    if (!knownProcess) continue

    for (const movement of result.movements) {
      const movementHash = buildMovementHash(movement)

      const existingMovement = await db.knownMovement.findUnique({
        where: {
          knownProcessId_movementHash: {
            knownProcessId: knownProcess.id,
            movementHash,
          },
        },
      })

      if (!existingMovement) {
        await db.knownMovement.create({
          data: { knownProcessId: knownProcess.id, movementHash },
        })

        const alert = await db.monitoringAlert.create({
          data: {
            entityId,
            type: "NEW_MOVEMENT",
            cnjNumber: result.cnjNumber,
            tribunal: result.tribunal,
            vara: result.vara,
            movementDate: movement.date,
            movementType: movement.type,
            movementContent: movement.content,
          },
        })
        newAlerts.push(alert)
      }
    }
  }

  return newAlerts
}

// ─── Vinculação e notificação ─────────────────────────────────────────────────

/**
 * Tenta vincular um alerta a um processo já existente no módulo de Gestão.
 * MVP: stub — vinculação real via módulo de processos será implementada na V2.
 */
export async function linkToExistingProcess(alertId: string): Promise<MonitoringAlert> {
  return db.monitoringAlert.findUniqueOrThrow({ where: { id: alertId } })
}

/**
 * Dispara notificação por e-mail para um alerta.
 * Falhas de e-mail não interrompem o fluxo.
 */
export async function notifyAlert(alertId: string): Promise<void> {
  const alert = await db.monitoringAlert.findUniqueOrThrow({
    where: { id: alertId },
    include: { entity: true },
  })

  const subject =
    alert.type === "NEW_PROCESS"
      ? `[Hamutech] Novo processo detectado — ${alert.cnjNumber}`
      : `[Hamutech] Nova movimentação detectada — ${alert.cnjNumber}`

  const text =
    alert.type === "NEW_PROCESS"
      ? [
          "Um novo processo foi detectado para a entidade monitorada.",
          "",
          `Número CNJ: ${alert.cnjNumber}`,
          `Tribunal: ${alert.tribunal ?? "N/A"}`,
          `Vara: ${alert.vara ?? "N/A"}`,
        ].join("\n")
      : [
          `Nova movimentação no processo ${alert.cnjNumber}.`,
          "",
          `Data: ${alert.movementDate?.toLocaleDateString("pt-BR") ?? "N/A"}`,
          `Tipo: ${alert.movementType ?? "N/A"}`,
          `Conteúdo: ${alert.movementContent ?? "N/A"}`,
        ].join("\n")

  try {
    await sendEmail({
      to: { address: `notificacoes+${alert.entity.accountId}@hamutech.com.br` },
      subject,
      text,
    })
  } catch {
    // Falha de e-mail não deve abortar o fluxo de alerta
  }
}

// ─── Leitura e listagem ───────────────────────────────────────────────────────

/**
 * Marca um alerta como lido.
 */
export async function markAlertAsRead(alertId: string, _userId: string): Promise<MonitoringAlert> {
  return db.monitoringAlert.update({
    where: { id: alertId },
    data: { readAt: new Date() },
  })
}

/**
 * Retorna todos os alertas não lidos de uma conta.
 */
export async function getPendingAlerts(accountId: string): Promise<MonitoringAlert[]> {
  return db.monitoringAlert.findMany({
    where: { entity: { accountId }, readAt: null },
    orderBy: { createdAt: "desc" },
  })
}
