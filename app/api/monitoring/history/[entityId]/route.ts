import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction } from "@/lib/auth/permissions"
import { getQueryHistory } from "@/lib/services/monitoring/query.service"
import { db } from "@/lib/db"

type Params = { params: Promise<{ entityId: string }> }

export async function GET(_request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado", code: 401 }, { status: 401 })
  }

  if (!canPerformAction(session.user.role, CASE_ACTIONS.MONITORING_READ)) {
    return NextResponse.json({ ok: false, error: "Acesso negado", code: 403 }, { status: 403 })
  }

  const { entityId } = await params

  // Verifica ownership
  const entity = await db.monitoredEntity.findFirst({
    where: { id: entityId, accountId: session.user.id },
  })

  if (!entity) {
    return NextResponse.json(
      { ok: false, error: "Entidade não encontrada", code: 404 },
      { status: 404 },
    )
  }

  const history = await getQueryHistory(entityId)

  return NextResponse.json({ ok: true, data: history })
}
