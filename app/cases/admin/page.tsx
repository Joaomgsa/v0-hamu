import Link from "next/link"

export default function CasesAdminPage() {
  return (
    <main className="min-h-screen bg-background p-6 pt-24">
      <section className="mx-auto max-w-3xl rounded-xl border border-border bg-card p-6 shadow-sm space-y-3">
        <h1 className="text-2xl font-semibold text-foreground">Administracao da plataforma</h1>
        <p className="text-sm text-muted-foreground">
          Area para configuracao de integracoes e permissoes do modulo juridico.
        </p>
        <Link href="/cases" className="inline-block rounded-lg border border-border px-3 py-2 text-sm">
          Voltar
        </Link>
      </section>
    </main>
  )
}
