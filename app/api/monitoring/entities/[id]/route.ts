import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction } from "@/lib/auth/permissions"
import {
  getEntityDetail,
  deleteEntity,
  EntityServiceError,
} from "@/lib/services/monitoring/entity.service"

type Params = { params: Promise<{ id: string }> }

export async function GET(_request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado", code: 401 }, { status: 401 })
  }

  if (!canPerformAction(session.user.role, CASE_ACTIONS.MONITORING_READ)) {
    return NextResponse.json({ ok: false, error: "Acesso negado", code: 403 }, { status: 403 })
  }

  const { id } = await params

  try {
    const entity = await getEntityDetail(id, session.user.id)
    return NextResponse.json({ ok: true, data: entity })
  } catch (error) {
    if (error instanceof EntityServiceError && error.code === "NOT_FOUND") {
      return NextResponse.json({ ok: false, error: error.message, code: 404 }, { status: 404 })
    }
    throw error
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado", code: 401 }, { status: 401 })
  }

  if (!canPerformAction(session.user.role, CASE_ACTIONS.MONITORING_DELETE)) {
    return NextResponse.json({ ok: false, error: "Acesso negado", code: 403 }, { status: 403 })
  }

  const { id } = await params

  try {
    await deleteEntity(id, session.user.id)
    return NextResponse.json({ ok: true, message: "Entidade removida com sucesso" })
  } catch (error) {
    if (error instanceof EntityServiceError && error.code === "NOT_FOUND") {
      return NextResponse.json({ ok: false, error: error.message, code: 404 }, { status: 404 })
    }
    throw error
  }
}
