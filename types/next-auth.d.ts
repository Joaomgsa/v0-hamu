import "next-auth"
import "next-auth/jwt"

import type { OabStatus, UserRole } from "@/lib/auth/roles"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      name?: string | null
      email?: string | null
      role: UserRole
      oabStatus: OabStatus
    }
  }

  interface User {
    id: string
    role: UserRole
    oabStatus: OabStatus
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string
    role: UserRole
    oabStatus: OabStatus
  }
}
