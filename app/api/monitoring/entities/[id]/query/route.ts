import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction } from "@/lib/auth/permissions"
import { EntityServiceError } from "@/lib/services/monitoring/entity.service"
import { enqueueMonitoringJob } from "@/lib/queue/enqueue"
import { db } from "@/lib/db"

type Params = { params: Promise<{ id: string }> }

export async function POST(_request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado", code: 401 }, { status: 401 })
  }

  if (!canPerformAction(session.user.role, CASE_ACTIONS.MONITORING_QUERY_MANUAL)) {
    return NextResponse.json({ ok: false, error: "Acesso negado", code: 403 }, { status: 403 })
  }

  const { id } = await params

  // Verificar que a entidade pertence à conta do usuário
  const entity = await db.monitoredEntity.findFirst({
    where: { id, accountId: session.user.id },
  })

  if (!entity) {
    return NextResponse.json(
      { ok: false, error: "Entidade não encontrada", code: 404 },
      { status: 404 },
    )
  }

  // Enfileira com prioridade alta (manual = priority 10)
  const job = await enqueueMonitoringJob(id, { priority: 10 })

  return NextResponse.json({
    ok: true,
    data: { jobId: job.id, status: job.status },
    message: "Consulta manual enfileirada",
  })
}
