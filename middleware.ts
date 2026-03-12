import { NextResponse } from "next/server"

import { auth } from "@/auth"
import { canAccessPath } from "@/lib/auth/permissions"

export default auth((req) => {
  const pathname = req.nextUrl.pathname
  const session = req.auth

  if (!session?.user) {
    const loginUrl = new URL("/login", req.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  const { role, oabStatus } = session.user
  if (!canAccessPath(pathname, role, oabStatus)) {
    return NextResponse.redirect(new URL("/forbidden", req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ["/cases/:path*"],
}
