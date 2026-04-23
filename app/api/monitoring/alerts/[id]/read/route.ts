import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction } from "@/lib/auth/permissions"
import { markAlertAsRead } from "@/lib/services/monitoring/alert.service"
import { db } from "@/lib/db"

type Params = { params: Promise<{ id: string }> }

export async function POST(_request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado", code: 401 }, { status: 401 })
  }

  if (!canPerformAction(session.user.role, CASE_ACTIONS.MONITORING_READ)) {
    return NextResponse.json({ ok: false, error: "Acesso negado", code: 403 }, { status: 403 })
  }

  const { id } = await params

  // Verifica que o alerta pertence à conta do usuário
  const alert = await db.monitoringAlert.findFirst({
    where: { id, entity: { accountId: session.user.id } },
  })

  if (!alert) {
    return NextResponse.json({ ok: false, error: "Alerta não encontrado", code: 404 }, { status: 404 })
  }

  const updated = await markAlertAsRead(id, session.user.id)

  return NextResponse.json({ ok: true, data: updated, message: "Alerta marcado como lido" })
}
