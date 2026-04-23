import type { JobStatus, JobType } from "@prisma/client"

export type { JobStatus, JobType }

export interface EnqueueOptions {
  /** Consultas manuais do usuário recebem priority=10; agendadas recebem 0. */
  priority?: number
  /** Agendar para um momento futuro. Padrão: agora. */
  scheduledAt?: Date
}

export interface JobRecord {
  id: string
  entityId: string
  type: JobType
  priority: number
  status: JobStatus
  attempts: number
  scheduledAt: Date
  startedAt: Date | null
  finishedAt: Date | null
  error: string | null
  createdAt: Date
}
