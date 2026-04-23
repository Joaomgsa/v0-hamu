import { db } from "@/lib/db"
import { encrypt, decrypt, hashIdentifier } from "@/lib/crypto"
import { isValidCPF, maskCPF } from "@/lib/validators/cpf"
import { isValidOAB, maskOAB } from "@/lib/validators/oab"
import { enqueueMonitoringJob } from "@/lib/queue/enqueue"

// ─── Erros de domínio ─────────────────────────────────────────────────────────

export class EntityServiceError extends Error {
  constructor(
    public readonly code:
      | "INVALID_IDENTIFIER"
      | "DUPLICATE"
      | "PLAN_LIMIT_REACHED"
      | "NOT_FOUND"
      | "FORBIDDEN",
    message: string,
  ) {
    super(message)
    this.name = "EntityServiceError"
  }
}

// ─── Tipos públicos ───────────────────────────────────────────────────────────

export type EntityType = "CPF" | "OAB"
export type EntityStatus = "PENDING_FIRST_QUERY" | "ACTIVE" | "PAUSED" | "QUERY_FAILED"

export interface CreateEntityParams {
  accountId: string
  type: EntityType
  /** CPF ou OAB em texto plano (sem máscara) */
  rawIdentifier: string
  label?: string
  createdBy: string
}

export interface EntitySummary {
  id: string
  accountId: string
  type: EntityType
  /** Identificador mascarado conforme LGPD (ex: ***.456.789-**) */
  maskedIdentifier: string
  label: string | null
  status: EntityStatus
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

export interface ListEntitiesFilters {
  type?: EntityType
  status?: EntityStatus
}

export interface PagedResult<T> {
  data: T[]
  total: number
  page: number
  pages: number
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const PAGE_SIZE = 20

/** Lida em cada chamada para permitir override via env nos testes. */
function maxEntities(): number {
  return Number(process.env.MAX_MONITORED_ENTITIES ?? 50)
}

// ─── Helpers internos ─────────────────────────────────────────────────────────

function maskIdentifier(type: EntityType, plaintext: string): string {
  return type === "CPF" ? maskCPF(plaintext) : maskOAB(plaintext)
}

function toSummary(
  entity: {
    id: string
    accountId: string
    type: string
    label: string | null
    status: string
    createdBy: string
    createdAt: Date
    updatedAt: Date
  },
  maskedIdentifier: string,
): EntitySummary {
  return {
    id: entity.id,
    accountId: entity.accountId,
    type: entity.type as EntityType,
    maskedIdentifier,
    label: entity.label,
    status: entity.status as EntityStatus,
    createdBy: entity.createdBy,
    createdAt: entity.createdAt,
    updatedAt: entity.updatedAt,
  }
}

async function assertOwnership(entityId: string, accountId: string) {
  const entity = await db.monitoredEntity.findFirst({ where: { id: entityId, accountId } })
  if (!entity) throw new EntityServiceError("NOT_FOUND", "Entidade não encontrada")
  return entity
}

// ─── Operações de serviço ─────────────────────────────────────────────────────

/**
 * Valida, criptografa, verifica duplicata e limite do plano, salva e enfileira job inicial.
 */
export async function createEntity(params: CreateEntityParams): Promise<EntitySummary> {
  const { accountId, type, rawIdentifier, label, createdBy } = params

  // 1. Validar formato e dígitos verificadores
  if (type === "CPF" && !isValidCPF(rawIdentifier)) {
    throw new EntityServiceError("INVALID_IDENTIFIER", "CPF inválido")
  }
  if (type === "OAB" && !isValidOAB(rawIdentifier)) {
    throw new EntityServiceError("INVALID_IDENTIFIER", "OAB inválida")
  }

  // 2. Verificar limite do plano (lido dinamicamente para suportar override em testes)
  const count = await db.monitoredEntity.count({ where: { accountId } })
  if (count >= maxEntities()) {
    throw new EntityServiceError(
      "PLAN_LIMIT_REACHED",
      `Limite de ${maxEntities()} entidades monitoradas atingido`,
    )
  }

  // 3. Verificar duplicata via hash (sem descriptografar registros existentes)
  const identifierHash = hashIdentifier(rawIdentifier)
  const existing = await db.monitoredEntity.findFirst({ where: { accountId, identifierHash } })
  if (existing) {
    throw new EntityServiceError("DUPLICATE", "Esta entidade já está sendo monitorada nesta conta")
  }

  // 4. Criptografar e persistir
  const identifier = encrypt(rawIdentifier)
  const entity = await db.monitoredEntity.create({
    data: { accountId, type, identifier, identifierHash, label: label ?? null, createdBy },
  })

  // 5. Enfileirar job inicial
  await enqueueMonitoringJob(entity.id)

  return toSummary(entity, maskIdentifier(type, rawIdentifier))
}

/**
 * Lista entidades com paginação (20/página) e filtros opcionais.
 * Descriptografa apenas para gerar a máscara LGPD.
 */
export async function listEntities(
  accountId: string,
  filters: ListEntitiesFilters = {},
  page = 1,
): Promise<PagedResult<EntitySummary>> {
  const where = {
    accountId,
    ...(filters.type ? { type: filters.type } : {}),
    ...(filters.status ? { status: filters.status } : {}),
  }

  const [total, entities] = await Promise.all([
    db.monitoredEntity.count({ where }),
    db.monitoredEntity.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ])

  const data = entities.map((e) =>
    toSummary(e, maskIdentifier(e.type as EntityType, decrypt(e.identifier))),
  )

  return {
    data,
    total,
    page,
    pages: Math.ceil(total / PAGE_SIZE) || 1,
  }
}

/**
 * Pausa o monitoramento de uma entidade.
 */
export async function pauseEntity(entityId: string, accountId: string): Promise<EntitySummary> {
  const entity = await assertOwnership(entityId, accountId)
  const updated = await db.monitoredEntity.update({
    where: { id: entityId },
    data: { status: "PAUSED" },
  })
  return toSummary(updated, maskIdentifier(entity.type as EntityType, decrypt(entity.identifier)))
}

/**
 * Retoma o monitoramento de uma entidade pausada e reenfileira job.
 */
export async function resumeEntity(entityId: string, accountId: string): Promise<EntitySummary> {
  const entity = await assertOwnership(entityId, accountId)
  const updated = await db.monitoredEntity.update({
    where: { id: entityId },
    data: { status: "ACTIVE" },
  })
  await enqueueMonitoringJob(entityId)
  return toSummary(updated, maskIdentifier(entity.type as EntityType, decrypt(entity.identifier)))
}

/**
 * Exclui entidade — cascade apaga jobs, alertas, processos conhecidos.
 */
export async function deleteEntity(entityId: string, accountId: string): Promise<void> {
  await assertOwnership(entityId, accountId)
  await db.monitoredEntity.delete({ where: { id: entityId } })
}

/**
 * Retorna entidade com as últimas 30 consultas e alertas não lidos.
 */
export async function getEntityDetail(
  entityId: string,
  accountId: string,
): Promise<EntitySummary & { queryHistory: unknown[]; pendingAlerts: unknown[] }> {
  const entity = await db.monitoredEntity.findFirst({
    where: { id: entityId, accountId },
    include: {
      queryHistory: { orderBy: { executedAt: "desc" }, take: 30 },
      alerts: { where: { readAt: null }, orderBy: { createdAt: "desc" } },
    },
  })
  if (!entity) throw new EntityServiceError("NOT_FOUND", "Entidade não encontrada")

  const plaintext = decrypt(entity.identifier)
  return {
    ...toSummary(entity, maskIdentifier(entity.type as EntityType, plaintext)),
    queryHistory: entity.queryHistory,
    pendingAlerts: entity.alerts,
  }
}
