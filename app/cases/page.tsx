import Link from "next/link"
import { Briefcase, Plus } from "lucide-react"
import { auth } from "@/auth"
import { canPerformAction, CASE_ACTIONS } from "@/lib/auth/permissions"
import { listProcesses } from "@/lib/services/processes/process.service"
import { ProcessList } from "@/components/lawtech/processes/ProcessList"
import { archiveProcessAction } from "./actions"

export default async function CasesPage() {
  const session = await auth()
  if (!session?.user) return null

  const user = session.user
  const canEdit = canPerformAction(user.role, CASE_ACTIONS.PROCESS_EDIT)
  const canCreate = canPerformAction(user.role, CASE_ACTIONS.PROCESS_CREATE)

  const result = await listProcesses(user.id)

  return (
    <main className="min-h-screen bg-background p-6 pt-24">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <h1 className="text-2xl font-semibold text-foreground">Processos</h1>
            <span className="text-sm text-muted-foreground">
              ({result.total} processo{result.total !== 1 ? "s" : ""})
            </span>
          </div>
          {canCreate && (
            <Link
              href="/cases/new"
              className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Novo processo
            </Link>
          )}
        </header>

        <ProcessList
          processes={result.data}
          total={result.total}
          page={result.page}
          pages={result.pages}
          canEdit={canEdit}
          onArchive={archiveProcessAction}
        />
      </div>
    </main>
  )
}
