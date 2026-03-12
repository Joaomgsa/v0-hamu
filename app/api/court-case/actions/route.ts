import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction, canSignDocuments, type CourtCaseAction } from "@/lib/auth/permissions"

const ACTION_POLICY: Record<string, CourtCaseAction> = {
  createProcess: CASE_ACTIONS.PROCESS_CREATE,
  editProcess: CASE_ACTIONS.PROCESS_EDIT,
  registerMovement: CASE_ACTIONS.MOVEMENT_REGISTER,
  manageDeadline: CASE_ACTIONS.DEADLINE_MANAGE,
  uploadDocument: CASE_ACTIONS.DOCUMENT_UPLOAD,
  registerAgreement: CASE_ACTIONS.AGREEMENT_REGISTER,
  approveAgreement: CASE_ACTIONS.AGREEMENT_APPROVE,
  signDocument: CASE_ACTIONS.DOCUMENT_SIGN,
}

export async function GET() {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Nao autenticado" }, { status: 401 })
  }

  return NextResponse.json({
    ok: true,
    role: session.user.role,
    oabStatus: session.user.oabStatus,
  })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Nao autenticado" }, { status: 401 })
  }

  const body = (await request.json()) as { action?: string }
  const action = body.action

  if (!action || !(action in ACTION_POLICY)) {
    return NextResponse.json({ error: "Acao invalida" }, { status: 400 })
  }

  const requiredAction = ACTION_POLICY[action]
  const { role, oabStatus } = session.user

  if (!canPerformAction(role, requiredAction)) {
    return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
  }

  if (requiredAction === CASE_ACTIONS.DOCUMENT_SIGN && !canSignDocuments(role, oabStatus)) {
    return NextResponse.json({ error: "Assinatura requer advogado com OAB valida" }, { status: 403 })
  }

  return NextResponse.json({
    ok: true,
    message: `Acao ${action} autorizada para ${role}`,
  })
}
