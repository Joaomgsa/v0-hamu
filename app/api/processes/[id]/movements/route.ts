import { z } from "zod"
import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction } from "@/lib/auth/permissions"
import {
  addMovement,
  listMovements,
  ProcessServiceError,
} from "@/lib/services/processes/process.service"

const addMovementSchema = z.object({
  date: z.string().datetime(),
  type: z.string().min(1, "Tipo obrigatório"),
  description: z.string().min(1, "Descrição obrigatória"),
})

type RouteContext = { params: Promise<{ id: string }> }

export async function GET(_req: Request, ctx: RouteContext) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado" }, { status: 401 })
  }
  if (!canPerformAction(session.user.role, CASE_ACTIONS.PROCESS_READ)) {
    return NextResponse.json({ ok: false, error: "Acesso negado" }, { status: 403 })
  }

  const { id } = await ctx.params
  try {
    const movements = await listMovements(id, session.user.id)
    return NextResponse.json({ ok: true, data: movements })
  } catch (error) {
    if (error instanceof ProcessServiceError && error.code === "NOT_FOUND") {
      return NextResponse.json({ ok: false, error: error.message }, { status: 404 })
    }
    return NextResponse.json({ ok: false, error: "Erro ao buscar movimentações" }, { status: 500 })
  }
}

export async function POST(request: Request, ctx: RouteContext) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado" }, { status: 401 })
  }
  if (!canPerformAction(session.user.role, CASE_ACTIONS.MOVEMENT_REGISTER)) {
    return NextResponse.json({ ok: false, error: "Acesso negado" }, { status: 403 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: "Body inválido" }, { status: 400 })
  }

  const parsed = addMovementSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.message }, { status: 422 })
  }

  const { id } = await ctx.params
  try {
    const movement = await addMovement(id, session.user.id, {
      date: new Date(parsed.data.date),
      type: parsed.data.type,
      description: parsed.data.description,
      createdBy: session.user.id,
    })
    return NextResponse.json({ ok: true, data: movement }, { status: 201 })
  } catch (error) {
    if (error instanceof ProcessServiceError) {
      const status = error.code === "NOT_FOUND" ? 404 : 403
      return NextResponse.json({ ok: false, error: error.message, code: error.code }, { status })
    }
    return NextResponse.json({ ok: false, error: "Erro ao registrar movimentação" }, { status: 500 })
  }
}
