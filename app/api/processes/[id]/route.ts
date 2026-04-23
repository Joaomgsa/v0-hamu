import { z } from "zod"
import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction } from "@/lib/auth/permissions"
import {
  getProcessDetail,
  updateProcess,
  archiveProcess,
  ProcessServiceError,
} from "@/lib/services/processes/process.service"

const updateBodySchema = z.object({
  title: z.string().min(1).optional(),
  type: z.enum(["RECLAMACAO_TRABALHISTA", "DISSIDIO_COLETIVO", "ACAO_CIVIL_PUBLICA", "OUTRO"]).optional(),
  status: z.enum(["EM_ANDAMENTO", "AGUARDANDO", "SUSPENSO", "ENCERRADO", "ARQUIVADO"]).optional(),
  tribunal: z.string().nullable().optional(),
  vara: z.string().nullable().optional(),
  subject: z.string().nullable().optional(),
  claimantName: z.string().nullable().optional(),
  defendantName: z.string().nullable().optional(),
  estimatedValue: z.number().positive().nullable().optional(),
  distributionDate: z.string().datetime().nullable().optional(),
  nextDeadline: z.string().datetime().nullable().optional(),
  responsibleId: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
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
    const process = await getProcessDetail(id, session.user.id)
    return NextResponse.json({ ok: true, data: process })
  } catch (error) {
    if (error instanceof ProcessServiceError && error.code === "NOT_FOUND") {
      return NextResponse.json({ ok: false, error: error.message }, { status: 404 })
    }
    return NextResponse.json({ ok: false, error: "Erro ao buscar processo" }, { status: 500 })
  }
}

export async function PATCH(request: Request, ctx: RouteContext) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado" }, { status: 401 })
  }
  if (!canPerformAction(session.user.role, CASE_ACTIONS.PROCESS_EDIT)) {
    return NextResponse.json({ ok: false, error: "Acesso negado" }, { status: 403 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: "Body inválido" }, { status: 400 })
  }

  const parsed = updateBodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.message }, { status: 422 })
  }

  const { id } = await ctx.params
  try {
    const updated = await updateProcess(id, session.user.id, {
      ...parsed.data,
      distributionDate: parsed.data.distributionDate
        ? new Date(parsed.data.distributionDate)
        : parsed.data.distributionDate,
      nextDeadline: parsed.data.nextDeadline
        ? new Date(parsed.data.nextDeadline)
        : parsed.data.nextDeadline,
    })
    return NextResponse.json({ ok: true, data: updated })
  } catch (error) {
    if (error instanceof ProcessServiceError) {
      const status = error.code === "NOT_FOUND" ? 404 : error.code === "FORBIDDEN" ? 403 : 400
      return NextResponse.json({ ok: false, error: error.message, code: error.code }, { status })
    }
    return NextResponse.json({ ok: false, error: "Erro ao atualizar processo" }, { status: 500 })
  }
}

export async function DELETE(_req: Request, ctx: RouteContext) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado" }, { status: 401 })
  }
  if (!canPerformAction(session.user.role, CASE_ACTIONS.PROCESS_EDIT)) {
    return NextResponse.json({ ok: false, error: "Acesso negado" }, { status: 403 })
  }

  const { id } = await ctx.params
  try {
    await archiveProcess(id, session.user.id)
    return NextResponse.json({ ok: true, data: { archived: true } })
  } catch (error) {
    if (error instanceof ProcessServiceError) {
      const status = error.code === "NOT_FOUND" ? 404 : 400
      return NextResponse.json({ ok: false, error: error.message, code: error.code }, { status })
    }
    return NextResponse.json({ ok: false, error: "Erro ao arquivar processo" }, { status: 500 })
  }
}
