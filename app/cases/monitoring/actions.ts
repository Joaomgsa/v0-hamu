"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { canPerformAction, CASE_ACTIONS } from "@/lib/auth/permissions"
import {
  createEntity,
  pauseEntity,
  resumeEntity,
  deleteEntity,
  EntityServiceError,
} from "@/lib/services/monitoring/entity.service"
import { markAlertAsRead } from "@/lib/services/monitoring/alert.service"
import { enqueueMonitoringJob } from "@/lib/queue/enqueue"
import type { AddEntityFormData } from "@/components/lawtech/monitoring/AddEntityDialog"

type ActionResult = { ok: true } | { ok: false; error: string; code?: string }

async function requireSession() {
  const session = await auth()
  if (!session?.user) throw new Error("NAO_AUTENTICADO")
  return session.user
}

export async function createEntityAction(data: AddEntityFormData): Promise<ActionResult> {
  try {
    const user = await requireSession()
    if (!canPerformAction(user.role, CASE_ACTIONS.MONITORING_CREATE)) {
      return { ok: false, error: "Sem permissão para criar monitoramento" }
    }
    await createEntity({
      accountId: user.id,
      type: data.type,
      rawIdentifier: data.rawIdentifier,
      label: data.label,
      createdBy: user.id,
    })
    revalidatePath("/cases/monitoring")
    return { ok: true }
  } catch (error) {
    if (error instanceof EntityServiceError) {
      return { ok: false, error: error.message, code: error.code }
    }
    if (error instanceof Error && error.message === "NAO_AUTENTICADO") {
      return { ok: false, error: "Não autenticado" }
    }
    return { ok: false, error: "Erro ao cadastrar entidade" }
  }
}

export async function pauseEntityAction(entityId: string): Promise<ActionResult> {
  try {
    const user = await requireSession()
    if (!canPerformAction(user.role, CASE_ACTIONS.MONITORING_PAUSE)) {
      return { ok: false, error: "Sem permissão para pausar monitoramento" }
    }
    await pauseEntity(entityId, user.id)
    revalidatePath("/cases/monitoring")
    return { ok: true }
  } catch (error) {
    if (error instanceof EntityServiceError) return { ok: false, error: error.message }
    return { ok: false, error: "Erro ao pausar entidade" }
  }
}

export async function resumeEntityAction(entityId: string): Promise<ActionResult> {
  try {
    const user = await requireSession()
    if (!canPerformAction(user.role, CASE_ACTIONS.MONITORING_PAUSE)) {
      return { ok: false, error: "Sem permissão para retomar monitoramento" }
    }
    await resumeEntity(entityId, user.id)
    revalidatePath("/cases/monitoring")
    return { ok: true }
  } catch (error) {
    if (error instanceof EntityServiceError) return { ok: false, error: error.message }
    return { ok: false, error: "Erro ao retomar entidade" }
  }
}

export async function deleteEntityAction(entityId: string): Promise<ActionResult> {
  try {
    const user = await requireSession()
    if (!canPerformAction(user.role, CASE_ACTIONS.MONITORING_DELETE)) {
      return { ok: false, error: "Sem permissão para excluir monitoramento" }
    }
    await deleteEntity(entityId, user.id)
    revalidatePath("/cases/monitoring")
    return { ok: true }
  } catch (error) {
    if (error instanceof EntityServiceError) return { ok: false, error: error.message }
    return { ok: false, error: "Erro ao excluir entidade" }
  }
}

export async function manualQueryAction(entityId: string): Promise<ActionResult> {
  try {
    const user = await requireSession()
    if (!canPerformAction(user.role, CASE_ACTIONS.MONITORING_QUERY_MANUAL)) {
      return { ok: false, error: "Sem permissão para consulta manual" }
    }
    await enqueueMonitoringJob(entityId, { priority: 10 })
    revalidatePath(`/cases/monitoring/${entityId}`)
    return { ok: true }
  } catch (error) {
    return { ok: false, error: "Erro ao enfileirar consulta" }
  }
}

export async function markAlertAsReadAction(alertId: string): Promise<ActionResult> {
  try {
    const user = await requireSession()
    await markAlertAsRead(alertId, user.id)
    revalidatePath("/cases/monitoring")
    return { ok: true }
  } catch {
    return { ok: false, error: "Erro ao marcar alerta como lido" }
  }
}
