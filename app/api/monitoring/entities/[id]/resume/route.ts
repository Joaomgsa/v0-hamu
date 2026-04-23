import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction } from "@/lib/auth/permissions"
import { resumeEntity, EntityServiceError } from "@/lib/services/monitoring/entity.service"

type Params = { params: Promise<{ id: string }> }

export async function POST(_request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado", code: 401 }, { status: 401 })
  }

  if (!canPerformAction(session.user.role, CASE_ACTIONS.MONITORING_PAUSE)) {
    return NextResponse.json({ ok: false, error: "Acesso negado", code: 403 }, { status: 403 })
  }

  const { id } = await params

  try {
    const entity = await resumeEntity(id, session.user.id)
    return NextResponse.json({ ok: true, data: entity, message: "Monitoramento retomado" })
  } catch (error) {
    if (error instanceof EntityServiceError && error.code === "NOT_FOUND") {
      return NextResponse.json({ ok: false, error: error.message, code: 404 }, { status: 404 })
    }
    throw error
  }
}
