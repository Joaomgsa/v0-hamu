import { redirect } from "next/navigation"
import Link from "next/link"
import { auth } from "@/auth"
import { canPerformAction, CASE_ACTIONS } from "@/lib/auth/permissions"
import { ProcessForm, type ProcessFormData } from "@/components/lawtech/processes/ProcessForm"
import { createProcessAction } from "../actions"

async function handleCreate(data: ProcessFormData) {
  "use server"
  const result = await createProcessAction(data)
  if (result.ok) {
    redirect("/cases")
  }
  return result
}

export default async function NewProcessPage() {
  const session = await auth()
  if (!session?.user) return null

  if (!canPerformAction(session.user.role, CASE_ACTIONS.PROCESS_CREATE)) {
    redirect("/cases")
  }

  return (
    <main className="min-h-screen bg-background p-6 pt-24">
      <div className="mx-auto max-w-2xl space-y-6">
        <header className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold text-foreground">Novo Processo</h1>
          <Link href="/cases" className="text-sm text-muted-foreground hover:text-foreground">
            Voltar
          </Link>
        </header>

        <div className="rounded-xl border border-border bg-card p-6 shadow-sm">
          <ProcessForm onSubmit={handleCreate} submitLabel="Cadastrar processo" />
        </div>
      </div>
    </main>
  )
}
