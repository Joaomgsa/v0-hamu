import { z } from "zod"
import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction } from "@/lib/auth/permissions"
import {
  createEntity,
  listEntities,
  EntityServiceError,
  type EntityType,
  type EntityStatus,
} from "@/lib/services/monitoring/entity.service"

const listQuerySchema = z.object({
  type: z.enum(["CPF", "OAB"]).optional(),
  status: z
    .enum(["PENDING_FIRST_QUERY", "ACTIVE", "PAUSED", "QUERY_FAILED"])
    .optional(),
  page: z.coerce.number().int().positive().default(1),
})

const createBodySchema = z.object({
  type: z.enum(["CPF", "OAB"]),
  identifier: z.string().min(1, "Identificador é obrigatório"),
  label: z.string().optional(),
})

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado", code: 401 }, { status: 401 })
  }

  if (!canPerformAction(session.user.role, CASE_ACTIONS.MONITORING_READ)) {
    return NextResponse.json({ ok: false, error: "Acesso negado", code: 403 }, { status: 403 })
  }

  const url = new URL(request.url)
  const parsed = listQuerySchema.safeParse({
    type: url.searchParams.get("type") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    page: url.searchParams.get("page") ?? 1,
  })

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.message, code: 422 },
      { status: 422 },
    )
  }

  const result = await listEntities(
    session.user.id,
    {
      type: parsed.data.type as EntityType | undefined,
      status: parsed.data.status as EntityStatus | undefined,
    },
    parsed.data.page,
  )

  return NextResponse.json({ ok: true, data: result })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado", code: 401 }, { status: 401 })
  }

  if (!canPerformAction(session.user.role, CASE_ACTIONS.MONITORING_CREATE)) {
    return NextResponse.json({ ok: false, error: "Acesso negado", code: 403 }, { status: 403 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: "Body inválido", code: 400 }, { status: 400 })
  }

  const parsed = createBodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.message, code: 422 },
      { status: 422 },
    )
  }

  try {
    const entity = await createEntity({
      accountId: session.user.id,
      type: parsed.data.type,
      rawIdentifier: parsed.data.identifier,
      label: parsed.data.label,
      createdBy: session.user.id,
    })

    return NextResponse.json(
      { ok: true, data: entity, message: "Entidade cadastrada com sucesso" },
      { status: 201 },
    )
  } catch (error) {
    if (error instanceof EntityServiceError) {
      if (error.code === "DUPLICATE") {
        return NextResponse.json(
          { ok: false, error: error.message, code: 409 },
          { status: 409 },
        )
      }
      if (error.code === "PLAN_LIMIT_REACHED" || error.code === "INVALID_IDENTIFIER") {
        return NextResponse.json(
          { ok: false, error: error.message, code: 422 },
          { status: 422 },
        )
      }
    }
    throw error
  }
}
