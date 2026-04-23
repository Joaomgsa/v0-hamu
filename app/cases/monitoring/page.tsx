import Link from "next/link"
import { Eye } from "lucide-react"
import { auth } from "@/auth"
import { canPerformAction, CASE_ACTIONS } from "@/lib/auth/permissions"
import { listEntities } from "@/lib/services/monitoring/entity.service"
import { MonitoringList } from "@/components/lawtech/monitoring/MonitoringList"
import { AddEntityDialog } from "@/components/lawtech/monitoring/AddEntityDialog"
import { PlanLimitBanner } from "@/components/lawtech/monitoring/PlanLimitBanner"
import {
  createEntityAction,
  pauseEntityAction,
  resumeEntityAction,
  deleteEntityAction,
  manualQueryAction,
} from "./actions"

const MAX_ENTITIES = Number(process.env.MAX_MONITORED_ENTITIES ?? 50)

export default async function MonitoringPage() {
  const session = await auth()
  if (!session?.user) return null

  const user = session.user
  const canManage = canPerformAction(user.role, CASE_ACTIONS.MONITORING_CREATE)

  const result = await listEntities(user.id)

  return (
    <main className="min-h-screen bg-background p-6 pt-24">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-semibold text-foreground">Monitoramento</h1>
            <span className="text-sm text-muted-foreground">
              ({result.total} entidade{result.total !== 1 ? "s" : ""})
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/cases" className="text-sm text-muted-foreground hover:text-foreground">
              Voltar
            </Link>
            {canManage && (
              <AddEntityDialog
                onSubmit={createEntityAction}
                atLimit={result.total >= MAX_ENTITIES}
              />
            )}
          </div>
        </header>

        {/* Banner de limite */}
        <PlanLimitBanner current={result.total} max={MAX_ENTITIES} />

        {/* Lista de entidades */}
        <MonitoringList
          entities={result.data}
          total={result.total}
          page={result.page}
          pages={result.pages}
          canManage={canManage}
          onPause={pauseEntityAction}
          onResume={resumeEntityAction}
          onDelete={deleteEntityAction}
          onQuery={manualQueryAction}
        />
      </div>
    </main>
  )
}
