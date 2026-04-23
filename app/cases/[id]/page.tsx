import { notFound } from "next/navigation"
import Link from "next/link"
import { Briefcase } from "lucide-react"
import { auth } from "@/auth"
import { canPerformAction, CASE_ACTIONS } from "@/lib/auth/permissions"
import { getProcessDetail } from "@/lib/services/processes/process.service"
import { ProcessStatusBadge } from "@/components/lawtech/processes/ProcessStatusBadge"
import { ProcessTypeBadge } from "@/components/lawtech/processes/ProcessTypeBadge"
import { MovementTimeline } from "@/components/lawtech/processes/MovementTimeline"
import { AddMovementDialog } from "@/components/lawtech/processes/AddMovementDialog"
import { addMovementAction } from "../actions"
import type { ProcessStatus, ProcessType } from "@/lib/services/processes/process.service"

type PageProps = { params: Promise<{ id: string }> }

export default async function ProcessDetailPage({ params }: PageProps) {
  const session = await auth()
  if (!session?.user) return null

  const { id } = await params
  const user = session.user
  const canRegisterMovement = canPerformAction(user.role, CASE_ACTIONS.MOVEMENT_REGISTER)
  const canEdit = canPerformAction(user.role, CASE_ACTIONS.PROCESS_EDIT)

  let process: Awaited<ReturnType<typeof getProcessDetail>>
  try {
    process = await getProcessDetail(id, user.id)
  } catch {
    notFound()
  }

  async function handleAddMovement(data: { date: string; type: string; description: string }) {
    "use server"
    return addMovementAction(id, data)
  }

  return (
    <main className="min-h-screen bg-background p-6 pt-24">
      <div className="mx-auto max-w-4xl space-y-6">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <h1 className="text-xl font-semibold text-foreground truncate max-w-lg">
              {process.title}
            </h1>
          </div>
          <Link href="/cases" className="text-sm text-muted-foreground hover:text-foreground">
            Voltar
          </Link>
        </header>

        {/* Resumo */}
        <div className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-sm text-muted-foreground">{process.cnjNumber}</span>
            <ProcessStatusBadge status={process.status as ProcessStatus} />
            <ProcessTypeBadge type={process.type as ProcessType} />
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm sm:grid-cols-3">
            {process.tribunal && (
              <>
                <dt className="text-muted-foreground">Tribunal</dt>
                <dd className="col-span-2 sm:col-span-1">{process.tribunal}</dd>
              </>
            )}
            {process.vara && (
              <>
                <dt className="text-muted-foreground">Vara</dt>
                <dd className="col-span-2 sm:col-span-1">{process.vara}</dd>
              </>
            )}
            {process.subject && (
              <>
                <dt className="text-muted-foreground">Matéria</dt>
                <dd className="col-span-2 sm:col-span-1">{process.subject}</dd>
              </>
            )}
            {process.claimantName && (
              <>
                <dt className="text-muted-foreground">Reclamante</dt>
                <dd className="col-span-2 sm:col-span-1">{process.claimantName}</dd>
              </>
            )}
            {process.defendantName && (
              <>
                <dt className="text-muted-foreground">Reclamado</dt>
                <dd className="col-span-2 sm:col-span-1">{process.defendantName}</dd>
              </>
            )}
            {process.estimatedValue && (
              <>
                <dt className="text-muted-foreground">Valor da causa</dt>
                <dd className="col-span-2 sm:col-span-1">
                  {Number(process.estimatedValue).toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </dd>
              </>
            )}
            {process.distributionDate && (
              <>
                <dt className="text-muted-foreground">Distribuição</dt>
                <dd className="col-span-2 sm:col-span-1">
                  {new Date(process.distributionDate).toLocaleDateString("pt-BR")}
                </dd>
              </>
            )}
            {process.nextDeadline && (
              <>
                <dt className="text-muted-foreground">Próx. prazo</dt>
                <dd className="col-span-2 sm:col-span-1">
                  {new Date(process.nextDeadline).toLocaleDateString("pt-BR")}
                </dd>
              </>
            )}
          </dl>

          {process.notes && (
            <div className="rounded-md bg-muted/50 px-3 py-2 text-sm text-muted-foreground">
              {process.notes}
            </div>
          )}

          {canEdit && (
            <div className="flex gap-2">
              <Link
                href={`/cases/${id}/edit`}
                className="rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted"
              >
                Editar
              </Link>
            </div>
          )}
        </div>

        {/* Movimentações */}
        <section className="rounded-xl border border-border bg-card p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Movimentações</h2>
            {canRegisterMovement && <AddMovementDialog onSubmit={handleAddMovement} />}
          </div>
          <MovementTimeline movements={process.movements} />
        </section>
      </div>
    </main>
  )
}
