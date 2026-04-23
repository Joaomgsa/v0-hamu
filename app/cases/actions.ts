"use server"

import { revalidatePath } from "next/cache"
import { auth } from "@/auth"
import { canPerformAction, CASE_ACTIONS } from "@/lib/auth/permissions"
import {
  createProcess,
  updateProcess,
  archiveProcess,
  addMovement,
  ProcessServiceError,
} from "@/lib/services/processes/process.service"
import type { ProcessFormData } from "@/components/lawtech/processes/ProcessForm"
import type { AddMovementFormData } from "@/components/lawtech/processes/AddMovementDialog"

type ActionResult = { ok: true } | { ok: false; error: string; code?: string }

async function requireSession() {
  const session = await auth()
  if (!session?.user) throw new Error("NAO_AUTENTICADO")
  return session.user
}

function handleError(error: unknown): ActionResult {
  if (error instanceof ProcessServiceError) {
    return { ok: false, error: error.message, code: error.code }
  }
  if (error instanceof Error && error.message === "NAO_AUTENTICADO") {
    return { ok: false, error: "Não autenticado" }
  }
  return { ok: false, error: "Erro inesperado" }
}

export async function createProcessAction(data: ProcessFormData): Promise<ActionResult> {
  try {
    const user = await requireSession()
    if (!canPerformAction(user.role, CASE_ACTIONS.PROCESS_CREATE)) {
      return { ok: false, error: "Sem permissão para criar processo" }
    }
    await createProcess({
      accountId: user.id,
      createdBy: user.id,
      cnjNumber: data.cnjNumber,
      title: data.title,
      type: data.type,
      status: data.status,
      tribunal: data.tribunal,
      vara: data.vara,
      subject: data.subject,
      claimantName: data.claimantName,
      defendantName: data.defendantName,
      estimatedValue: data.estimatedValue ? Number(data.estimatedValue) : undefined,
      distributionDate: data.distributionDate ? new Date(data.distributionDate) : undefined,
      nextDeadline: data.nextDeadline ? new Date(data.nextDeadline) : undefined,
      notes: data.notes,
    })
    revalidatePath("/cases")
    return { ok: true }
  } catch (error) {
    return handleError(error)
  }
}

export async function updateProcessAction(
  id: string,
  data: Partial<ProcessFormData>,
): Promise<ActionResult> {
  try {
    const user = await requireSession()
    if (!canPerformAction(user.role, CASE_ACTIONS.PROCESS_EDIT)) {
      return { ok: false, error: "Sem permissão para editar processo" }
    }
    await updateProcess(id, user.id, {
      title: data.title,
      type: data.type,
      status: data.status,
      tribunal: data.tribunal,
      vara: data.vara,
      subject: data.subject,
      claimantName: data.claimantName,
      defendantName: data.defendantName,
      estimatedValue: data.estimatedValue ? Number(data.estimatedValue) : undefined,
      distributionDate: data.distributionDate ? new Date(data.distributionDate) : undefined,
      nextDeadline: data.nextDeadline ? new Date(data.nextDeadline) : undefined,
      notes: data.notes,
    })
    revalidatePath("/cases")
    revalidatePath(`/cases/${id}`)
    return { ok: true }
  } catch (error) {
    return handleError(error)
  }
}

export async function archiveProcessAction(id: string): Promise<ActionResult> {
  try {
    const user = await requireSession()
    if (!canPerformAction(user.role, CASE_ACTIONS.PROCESS_EDIT)) {
      return { ok: false, error: "Sem permissão para arquivar processo" }
    }
    await archiveProcess(id, user.id)
    revalidatePath("/cases")
    revalidatePath(`/cases/${id}`)
    return { ok: true }
  } catch (error) {
    return handleError(error)
  }
}

export async function addMovementAction(
  processId: string,
  data: AddMovementFormData,
): Promise<ActionResult> {
  try {
    const user = await requireSession()
    if (!canPerformAction(user.role, CASE_ACTIONS.MOVEMENT_REGISTER)) {
      return { ok: false, error: "Sem permissão para registrar movimentação" }
    }
    await addMovement(processId, user.id, {
      date: new Date(data.date),
      type: data.type,
      description: data.description,
      createdBy: user.id,
    })
    revalidatePath(`/cases/${processId}`)
    return { ok: true }
  } catch (error) {
    return handleError(error)
  }
}
