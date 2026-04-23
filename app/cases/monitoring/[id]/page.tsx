import { notFound } from "next/navigation"
import Link from "next/link"
import { Eye, ArrowLeft } from "lucide-react"
import { auth } from "@/auth"
import { canPerformAction, CASE_ACTIONS } from "@/lib/auth/permissions"
import { getEntityDetail } from "@/lib/services/monitoring/entity.service"
import { getPendingAlerts } from "@/lib/services/monitoring/alert.service"
import { EntityServiceError } from "@/lib/services/monitoring/entity.service"
import { EntityStatusBadge } from "@/components/lawtech/monitoring/EntityStatusBadge"
import { QueryHistoryTable } from "@/components/lawtech/monitoring/QueryHistoryTable"
import { AlertList } from "@/components/lawtech/monitoring/AlertList"
import { ManualQueryButton } from "@/components/lawtech/monitoring/ManualQueryButton"
import { markAlertAsReadAction, manualQueryAction } from "../actions"

interface Props {
  params: Promise<{ id: string }>
}

async function fetchAlerts(accountId: string) {
  "use server"
  const alerts = await getPendingAlerts(accountId)
  return alerts.map((a) => ({
    id: a.id,
    type: a.type as "NEW_PROCESS" | "NEW_MOVEMENT",
    cnjNumber: a.cnjNumber,
    tribunal: a.tribunal,
    vara: a.vara,
    distributionDate: a.distributionDate,
    movementDate: a.movementDate,
    movementType: a.movementType,
    movementContent: a.movementContent,
    linkedProcessId: a.linkedProcessId,
    createdAt: a.createdAt,
  }))
}

export default async function EntityDetailPage({ params }: Props) {
  const { id } = await params
  const session = await auth()
  if (!session?.user) return null

  const user = session.user

  let detail
  try {
    detail = await getEntityDetail(id, user.id)
  } catch (err) {
    if (err instanceof EntityServiceError && err.code === "NOT_FOUND") notFound()
    throw err
  }

  const canManualQuery = canPerformAction(user.role, CASE_ACTIONS.MONITORING_QUERY_MANUAL)

  const pendingAlerts = await getPendingAlerts(user.id)
  const entityAlerts = pendingAlerts
    .filter((a) => a.entityId === id)
    .map((a) => ({
      id: a.id,
      type: a.type as "NEW_PROCESS" | "NEW_MOVEMENT",
      cnjNumber: a.cnjNumber,
      tribunal: a.tribunal,
      vara: a.vara,
      distributionDate: a.distributionDate,
      movementDate: a.movementDate,
      movementType: a.movementType,
      movementContent: a.movementContent,
      linkedProcessId: a.linkedProcessId,
      createdAt: a.createdAt,
    }))

  const historyEntries = (detail.queryHistory as Array<{
    id: string
    executedAt: Date
    status: "SUCCESS" | "FAILURE" | "IN_PROGRESS"
    processesFound: number
    movementsFound: number
    errorMessage: string | null
  }>)

  const accountId = user.id

  return (
    <main className="min-h-screen bg-background p-6 pt-24">
      <div className="mx-auto max-w-4xl space-y-8">
        {/* Header */}
        <header className="space-y-2">
          <Link
            href="/cases/monitoring"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao monitoramento
          </Link>
          <div className="flex items-center gap-3">
            <Eye className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-semibold font-mono">{detail.maskedIdentifier}</h1>
            <EntityStatusBadge status={detail.status} />
          </div>
          {detail.label && (
            <p className="text-sm text-muted-foreground">{detail.label}</p>
          )}
        </header>

        {/* Ações */}
        {canManualQuery && (
          <div className="flex items-center gap-4 rounded-lg border border-border bg-card p-4">
            <p className="text-sm text-muted-foreground flex-1">
              Última atualização: {
                historyEntries[0]
                  ? new Date(historyEntries[0].executedAt).toLocaleString("pt-BR")
                  : "Nunca consultado"
              }
            </p>
            <ManualQueryButton entityId={id} onQuery={manualQueryAction} />
          </div>
        )}

        {/* Alertas */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Alertas</h2>
          <AlertList
            initialAlerts={entityAlerts}
            onFetch={async () => {
              "use server"
              return fetchAlerts(accountId)
            }}
            onMarkRead={markAlertAsReadAction}
          />
        </section>

        {/* Histórico de consultas */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Histórico de consultas</h2>
          <QueryHistoryTable entries={historyEntries} />
        </section>
      </div>
    </main>
  )
}
