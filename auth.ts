import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"
import type { NextAuthConfig } from "next-auth"

import { findDevUserByCredentials } from "@/lib/auth/dev-users"
import type { OabStatus, UserRole } from "@/lib/auth/roles"

const authConfig: NextAuthConfig = {
  secret: process.env.AUTH_SECRET ?? "dev-only-auth-secret",
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email
        const password = credentials?.password

        if (typeof email !== "string" || typeof password !== "string") {
          return null
        }

        const user = findDevUserByCredentials(email, password)
        if (!user) return null

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          oabStatus: user.oabStatus,
        }
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = user.role as UserRole
        token.oabStatus = user.oabStatus as OabStatus
      }
      return token
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "")
        session.user.role = (token.role ?? "CLIENTE_EMPRESA") as UserRole
        session.user.oabStatus = (token.oabStatus ?? "NAO_APLICAVEL") as OabStatus
      }
      return session
    },
  },
}

export const { handlers, auth, signIn, signOut } = NextAuth(authConfig)
