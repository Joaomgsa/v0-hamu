import Link from "next/link"

export default function SignaturePage() {
  return (
    <main className="min-h-screen bg-background p-6 pt-24">
      <section className="mx-auto max-w-3xl rounded-xl border border-border bg-card p-6 shadow-sm space-y-3">
        <h1 className="text-2xl font-semibold text-foreground">Assinatura de pecas</h1>
        <p className="text-sm text-muted-foreground">
          Area restrita para assinatura digital de pecas por advogado com OAB valida.
        </p>
        <Link href="/cases" className="inline-block rounded-lg border border-border px-3 py-2 text-sm">
          Voltar
        </Link>
      </section>
    </main>
  )
}
