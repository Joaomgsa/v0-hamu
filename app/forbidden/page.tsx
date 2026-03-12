import Link from "next/link"

export default function ForbiddenPage() {
  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <section className="w-full max-w-lg rounded-xl border border-border bg-card p-8 shadow-sm text-center">
        <p className="text-sm font-medium text-amber-500 mb-2">Erro 403</p>
        <h1 className="text-2xl font-semibold text-foreground mb-3">Acesso negado</h1>
        <p className="text-muted-foreground mb-6">
          Seu perfil atual nao possui permissao para acessar este recurso.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link href="/cases" className="rounded-lg bg-primary px-4 py-2 text-primary-foreground font-medium">
            Voltar para modulo
          </Link>
          <Link href="/" className="rounded-lg border border-border px-4 py-2 text-foreground font-medium">
            Ir para inicio
          </Link>
        </div>
      </section>
    </main>
  )
}
