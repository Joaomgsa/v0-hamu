import { redirect } from "next/navigation"
import { auth } from "@/auth"
import { canPerformAction, CASE_ACTIONS } from "@/lib/auth/permissions"

export default async function CasesLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (!session?.user) {
    redirect("/login?callbackUrl=/cases")
  }

  if (!canPerformAction(session.user.role, CASE_ACTIONS.PROCESS_READ)) {
    redirect("/cases/forbidden")
  }

  return <>{children}</>
}
