import { z } from "zod"
import { NextResponse } from "next/server"
import { auth } from "@/auth"
import { CASE_ACTIONS, canPerformAction } from "@/lib/auth/permissions"
import {
  createProcess,
  listProcesses,
  ProcessServiceError,
  type ProcessType,
  type ProcessStatus,
} from "@/lib/services/processes/process.service"

const listQuerySchema = z.object({
  status: z.enum(["EM_ANDAMENTO", "AGUARDANDO", "SUSPENSO", "ENCERRADO", "ARQUIVADO"]).optional(),
  type: z.enum(["RECLAMACAO_TRABALHISTA", "DISSIDIO_COLETIVO", "ACAO_CIVIL_PUBLICA", "OUTRO"]).optional(),
  tribunal: z.string().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().default(1),
})

const createBodySchema = z.object({
  cnjNumber: z.string().min(1, "Número CNJ obrigatório"),
  title: z.string().min(1, "Título obrigatório"),
  type: z.enum(["RECLAMACAO_TRABALHISTA", "DISSIDIO_COLETIVO", "ACAO_CIVIL_PUBLICA", "OUTRO"]),
  status: z.enum(["EM_ANDAMENTO", "AGUARDANDO", "SUSPENSO", "ENCERRADO", "ARQUIVADO"]).optional(),
  tribunal: z.string().optional(),
  vara: z.string().optional(),
  subject: z.string().optional(),
  claimantName: z.string().optional(),
  defendantName: z.string().optional(),
  estimatedValue: z.number().positive().optional(),
  distributionDate: z.string().datetime().optional(),
  nextDeadline: z.string().datetime().optional(),
  responsibleId: z.string().optional(),
  notes: z.string().optional(),
})

export async function GET(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado" }, { status: 401 })
  }
  if (!canPerformAction(session.user.role, CASE_ACTIONS.PROCESS_READ)) {
    return NextResponse.json({ ok: false, error: "Acesso negado" }, { status: 403 })
  }

  const url = new URL(request.url)
  const parsed = listQuerySchema.safeParse({
    status: url.searchParams.get("status") ?? undefined,
    type: url.searchParams.get("type") ?? undefined,
    tribunal: url.searchParams.get("tribunal") ?? undefined,
    search: url.searchParams.get("search") ?? undefined,
    page: url.searchParams.get("page") ?? 1,
  })
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.message }, { status: 422 })
  }

  const result = await listProcesses(
    session.user.id,
    {
      status: parsed.data.status as ProcessStatus | undefined,
      type: parsed.data.type as ProcessType | undefined,
      tribunal: parsed.data.tribunal,
      search: parsed.data.search,
    },
    parsed.data.page,
  )

  return NextResponse.json({ ok: true, data: result })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ ok: false, error: "Não autenticado" }, { status: 401 })
  }
  if (!canPerformAction(session.user.role, CASE_ACTIONS.PROCESS_CREATE)) {
    return NextResponse.json({ ok: false, error: "Acesso negado" }, { status: 403 })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: "Body inválido" }, { status: 400 })
  }

  const parsed = createBodySchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.message }, { status: 422 })
  }

  try {
    const process = await createProcess({
      accountId: session.user.id,
      createdBy: session.user.id,
      ...parsed.data,
      distributionDate: parsed.data.distributionDate ? new Date(parsed.data.distributionDate) : undefined,
      nextDeadline: parsed.data.nextDeadline ? new Date(parsed.data.nextDeadline) : undefined,
    })
    return NextResponse.json({ ok: true, data: process }, { status: 201 })
  } catch (error) {
    if (error instanceof ProcessServiceError) {
      const status = error.code === "INVALID_CNJ" ? 422 : error.code === "DUPLICATE" ? 409 : 400
      return NextResponse.json({ ok: false, error: error.message, code: error.code }, { status })
    }
    return NextResponse.json({ ok: false, error: "Erro ao criar processo" }, { status: 500 })
  }
}
