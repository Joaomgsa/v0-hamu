import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction } from "@/lib/auth/permissions"
import { getPendingAlerts } from "@/lib/services/monitoring/alert.service"

export async function GET() {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado", code: 401 }, { status: 401 })
  }

  if (!canPerformAction(session.user.role, CASE_ACTIONS.MONITORING_READ)) {
    return NextResponse.json({ ok: false, error: "Acesso negado", code: 403 }, { status: 403 })
  }

  const alerts = await getPendingAlerts(session.user.id)

  return NextResponse.json({ ok: true, data: alerts })
}
