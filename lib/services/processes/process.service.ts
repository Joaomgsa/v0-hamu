import { db } from "@/lib/db"
import { isValidCNJ } from "@/lib/validators/cnj"
import type { Decimal } from "@prisma/client/runtime/library"

// ─── Erros de domínio ─────────────────────────────────────────────────────────

export class ProcessServiceError extends Error {
  constructor(
    public readonly code: "INVALID_CNJ" | "DUPLICATE" | "NOT_FOUND" | "FORBIDDEN",
    message: string,
  ) {
    super(message)
    this.name = "ProcessServiceError"
  }
}

// ─── Tipos públicos ───────────────────────────────────────────────────────────

export type ProcessType =
  | "RECLAMACAO_TRABALHISTA"
  | "DISSIDIO_COLETIVO"
  | "ACAO_CIVIL_PUBLICA"
  | "OUTRO"

export type ProcessStatus =
  | "EM_ANDAMENTO"
  | "AGUARDANDO"
  | "SUSPENSO"
  | "ENCERRADO"
  | "ARQUIVADO"

export interface CreateProcessParams {
  accountId: string
  cnjNumber: string
  title: string
  type: ProcessType
  status?: ProcessStatus
  tribunal?: string
  vara?: string
  subject?: string
  claimantName?: string
  defendantName?: string
  estimatedValue?: number
  distributionDate?: Date
  nextDeadline?: Date
  responsibleId?: string
  notes?: string
  createdBy: string
}

export interface UpdateProcessParams {
  title?: string
  type?: ProcessType
  status?: ProcessStatus
  tribunal?: string
  vara?: string
  subject?: string
  claimantName?: string
  defendantName?: string
  estimatedValue?: number | null
  distributionDate?: Date | null
  nextDeadline?: Date | null
  responsibleId?: string | null
  notes?: string | null
}

export interface AddMovementParams {
  date: Date
  type: string
  description: string
  createdBy: string
}

export interface ProcessSummary {
  id: string
  accountId: string
  cnjNumber: string
  title: string
  type: ProcessType
  status: ProcessStatus
  tribunal: string | null
  vara: string | null
  subject: string | null
  claimantName: string | null
  defendantName: string | null
  estimatedValue: Decimal | null
  distributionDate: Date | null
  nextDeadline: Date | null
  responsibleId: string | null
  notes: string | null
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface ProcessMovementSummary {
  id: string
  processId: string
  date: Date
  type: string
  description: string
  createdBy: string
  createdAt: Date
}

export interface ListProcessesFilters {
  status?: ProcessStatus
  type?: ProcessType
  tribunal?: string
  search?: string
}

export interface PagedResult<T> {
  data: T[]
  total: number
  page: number
  pages: number
}

const PAGE_SIZE = 20

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function assertOwnership(processId: string, accountId: string) {
  const process = await db.courtCase.findFirst({ where: { id: processId, accountId } })
  if (!process) throw new ProcessServiceError("NOT_FOUND", "Processo não encontrado")
  return process
}

// ─── Operações de serviço ─────────────────────────────────────────────────────

export async function createProcess(params: CreateProcessParams): Promise<ProcessSummary> {
  if (!isValidCNJ(params.cnjNumber)) {
    throw new ProcessServiceError("INVALID_CNJ", "Número CNJ inválido")
  }

  const existing = await db.courtCase.findFirst({
    where: { accountId: params.accountId, cnjNumber: params.cnjNumber },
  })
  if (existing) {
    throw new ProcessServiceError("DUPLICATE", "Processo com este número CNJ já cadastrado nesta conta")
  }

  const process = await db.courtCase.create({
    data: {
      accountId: params.accountId,
      cnjNumber: params.cnjNumber,
      title: params.title,
      type: params.type,
      status: params.status ?? "EM_ANDAMENTO",
      tribunal: params.tribunal ?? null,
      vara: params.vara ?? null,
      subject: params.subject ?? null,
      claimantName: params.claimantName ?? null,
      defendantName: params.defendantName ?? null,
      estimatedValue: params.estimatedValue ?? null,
      distributionDate: params.distributionDate ?? null,
      nextDeadline: params.nextDeadline ?? null,
      responsibleId: params.responsibleId ?? null,
      notes: params.notes ?? null,
      createdBy: params.createdBy,
    },
  })

  return process as ProcessSummary
}

export async function listProcesses(
  accountId: string,
  filters: ListProcessesFilters = {},
  page = 1,
): Promise<PagedResult<ProcessSummary>> {
  const where: Record<string, unknown> = { accountId }
  if (filters.status) where.status = filters.status
  if (filters.type) where.type = filters.type
  if (filters.tribunal) where.tribunal = { contains: filters.tribunal }
  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search } },
      { cnjNumber: { contains: filters.search } },
      { claimantName: { contains: filters.search } },
      { defendantName: { contains: filters.search } },
    ]
  }

  const [total, data] = await Promise.all([
    db.courtCase.count({ where }),
    db.courtCase.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ])

  return {
    data: data as ProcessSummary[],
    total,
    page,
    pages: Math.ceil(total / PAGE_SIZE) || 1,
  }
}

export async function getProcessDetail(
  processId: string,
  accountId: string,
): Promise<ProcessSummary & { movements: ProcessMovementSummary[]; documents: unknown[] }> {
  const process = await db.courtCase.findFirst({
    where: { id: processId, accountId },
    include: {
      movements: { orderBy: { date: "desc" } },
      documents: { orderBy: { createdAt: "desc" } },
    },
  })
  if (!process) throw new ProcessServiceError("NOT_FOUND", "Processo não encontrado")

  return process as ProcessSummary & { movements: ProcessMovementSummary[]; documents: unknown[] }
}

export async function updateProcess(
  processId: string,
  accountId: string,
  data: UpdateProcessParams,
): Promise<ProcessSummary> {
  await assertOwnership(processId, accountId)

  const updated = await db.courtCase.update({
    where: { id: processId },
    data: {
      ...(data.title !== undefined && { title: data.title }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.status !== undefined && { status: data.status }),
      ...(data.tribunal !== undefined && { tribunal: data.tribunal }),
      ...(data.vara !== undefined && { vara: data.vara }),
      ...(data.subject !== undefined && { subject: data.subject }),
      ...(data.claimantName !== undefined && { claimantName: data.claimantName }),
      ...(data.defendantName !== undefined && { defendantName: data.defendantName }),
      ...(data.estimatedValue !== undefined && { estimatedValue: data.estimatedValue }),
      ...(data.distributionDate !== undefined && { distributionDate: data.distributionDate }),
      ...(data.nextDeadline !== undefined && { nextDeadline: data.nextDeadline }),
      ...(data.responsibleId !== undefined && { responsibleId: data.responsibleId }),
      ...(data.notes !== undefined && { notes: data.notes }),
    },
  })

  return updated as ProcessSummary
}

export async function archiveProcess(processId: string, accountId: string): Promise<ProcessSummary> {
  await assertOwnership(processId, accountId)

  const updated = await db.courtCase.update({
    where: { id: processId },
    data: { status: "ARQUIVADO" },
  })

  return updated as ProcessSummary
}

export async function addMovement(
  processId: string,
  accountId: string,
  data: AddMovementParams,
): Promise<ProcessMovementSummary> {
  await assertOwnership(processId, accountId)

  const movement = await db.processMovement.create({
    data: {
      processId,
      date: data.date,
      type: data.type,
      description: data.description,
      createdBy: data.createdBy,
    },
  })

  return movement
}

export async function listMovements(
  processId: string,
  accountId: string,
): Promise<ProcessMovementSummary[]> {
  await assertOwnership(processId, accountId)

  const movements = await db.processMovement.findMany({
    where: { processId },
    orderBy: { date: "desc" },
  })

  return movements
}
