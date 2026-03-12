import { auth } from "@/auth"
import { signIn } from "@/auth"
import { AuthError } from "next-auth"
import { redirect } from "next/navigation"

type LoginPageProps = {
  searchParams: Promise<{
    callbackUrl?: string
    error?: string
  }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const session = await auth()
  const params = await searchParams
  const callbackUrl = params.callbackUrl ?? "/cases"

  async function loginWithCredentials(formData: FormData) {
    "use server"

    const email = String(formData.get("email") ?? "")
    const password = String(formData.get("password") ?? "")
    const requestedCallback = String(formData.get("callbackUrl") ?? "/cases")

    try {
      await signIn("credentials", {
        email,
        password,
        redirectTo: requestedCallback,
      })
    } catch (error) {
      if (error instanceof AuthError) {
        redirect(`/login?error=CredentialsSignin&callbackUrl=${encodeURIComponent(requestedCallback)}`)
      }
      throw error
    }
  }

  if (session?.user) {
    redirect("/cases")
  }

  return (
    <main className="min-h-screen bg-background flex items-center justify-center p-4">
      <section className="w-full max-w-md rounded-xl border border-border bg-card p-6 shadow-sm">
        <h1 className="text-2xl font-semibold text-foreground mb-2">Acesso ao modulo juridico</h1>
        <p className="text-sm text-muted-foreground mb-6">
          Use uma conta de desenvolvimento para validar perfis e permissoes.
        </p>
        <form action={loginWithCredentials} className="space-y-4">
          <input type="hidden" name="callbackUrl" value={callbackUrl} />

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              defaultValue="advogado@hamu.local"
              className="w-full rounded-lg border border-border bg-background px-3 py-2"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1">
              Senha
            </label>
            <input
              id="password"
              name="password"
              type="password"
              defaultValue="123456"
              className="w-full rounded-lg border border-border bg-background px-3 py-2"
              required
            />
          </div>

          {params.error ? <p className="text-sm text-red-500">Credenciais invalidas</p> : null}

          <button type="submit" className="w-full rounded-lg bg-primary px-4 py-2 text-primary-foreground font-medium">
            Entrar
          </button>
        </form>
        <div className="mt-6 text-xs text-muted-foreground space-y-1">
          <p>Perfis de teste: advogado@hamu.local, assistente@hamu.local, gestor@hamu.local, cliente@hamu.local, admin@hamu.local</p>
          <p>Senha padrao: 123456</p>
        </div>
      </section>
    </main>
  )
}
