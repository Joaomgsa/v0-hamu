import Link from "next/link"
import { redirect } from "next/navigation"

import { auth } from "@/auth"
import { CASE_ACTIONS, ROLE_LABELS, canPerformAction, canSignDocuments } from "@/lib/auth/permissions"

const ACTION_LABELS = [
  { key: CASE_ACTIONS.PROCESS_CREATE, label: "Criar processo" },
  { key: CASE_ACTIONS.PROCESS_EDIT, label: "Editar processo" },
  { key: CASE_ACTIONS.MOVEMENT_REGISTER, label: "Registrar movimentacao" },
  { key: CASE_ACTIONS.DEADLINE_MANAGE, label: "Gerenciar prazo" },
  { key: CASE_ACTIONS.DOCUMENT_UPLOAD, label: "Upload de documentos" },
  { key: CASE_ACTIONS.AGREEMENT_REGISTER, label: "Registrar acordo" },
  { key: CASE_ACTIONS.AGREEMENT_APPROVE, label: "Aprovar acordo" },
  { key: CASE_ACTIONS.DOCUMENT_SIGN, label: "Assinar peca" },
]

export default async function CasesPage() {
  const session = await auth()

  if (!session?.user) {
    redirect("/login?callbackUrl=/cases")
  }

  const { user } = session

  return (
    <main className="min-h-screen bg-background p-6 pt-24">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <h1 className="text-2xl font-semibold text-foreground">Modulo de Gestao de Processos Judiciais</h1>
          <p className="text-sm text-muted-foreground mt-2">
            Perfil ativo: {ROLE_LABELS[user.role]} | OAB: {user.oabStatus}
          </p>
          <div className="mt-4 flex gap-3 flex-wrap">
            <Link href="/cases/operations" className="rounded-lg border border-border px-3 py-2 text-sm">Operacoes</Link>
            <Link href="/cases/agreements/approvals" className="rounded-lg border border-border px-3 py-2 text-sm">Aprovacoes</Link>
            <Link href="/cases/signature" className="rounded-lg border border-border px-3 py-2 text-sm">Assinatura</Link>
            <Link href="/cases/admin" className="rounded-lg border border-border px-3 py-2 text-sm">Administracao</Link>
          </div>
        </header>

        <section className="rounded-xl border border-border bg-card p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-foreground mb-3">Acoes disponiveis por perfil</h2>
          <ul className="space-y-2">
            {ACTION_LABELS.map((action) => {
              const hasPermission = canPerformAction(user.role, action.key)
              const hasOabForSignature =
                action.key === CASE_ACTIONS.DOCUMENT_SIGN
                  ? canSignDocuments(user.role, user.oabStatus)
                  : true

              const allowed = hasPermission && hasOabForSignature

              return (
                <li key={action.key} className="flex items-center justify-between rounded-lg border border-border px-3 py-2">
                  <span className="text-sm text-foreground">{action.label}</span>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded ${
                      allowed ? "bg-emerald-500/15 text-emerald-500" : "bg-rose-500/15 text-rose-500"
                    }`}
                  >
                    {allowed ? "Permitido" : "Negado"}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </main>
  )
}
