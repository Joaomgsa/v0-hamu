"use client"

import { useState } from "react"
import Link from "next/link"
import {
  Scale,
  Search,
  ChevronDown,
  Bell,
  LayoutDashboard,
  Clock,
  CalendarDays,
  FileText,
  BarChart3,
  Settings,
  Menu,
  X,
  Building2,
  Eye,
} from "lucide-react"

import type { AppSessionUser, UserRole } from "@/lib/auth/roles"

const MONITORING_ROLES: UserRole[] = [
  "GESTOR_JURIDICO",
  "ADVOGADO_RESPONSAVEL",
  "ASSISTENTE_JURIDICO",
  "ADMIN_PLATAFORMA",
]

const baseNavLinks = [
  { label: "Processos", href: "/cases", icon: LayoutDashboard },
  { label: "Prazos", href: "#prazos", icon: Clock },
  { label: "Audiências", href: "#audiencias", icon: CalendarDays },
  { label: "Documentos", href: "#documentos", icon: FileText },
  { label: "Relatórios", href: "#relatorios", icon: BarChart3 },
  { label: "Configurações", href: "#configuracoes", icon: Settings },
]

function getNavLinks(user?: AppSessionUser) {
  const links = [...baseNavLinks]
  if (user && MONITORING_ROLES.includes(user.role)) {
    links.splice(1, 0, { label: "Monitoramento", href: "/cases/monitoring", icon: Eye })
  }
  return links
}

type NavbarProps = {
  user?: AppSessionUser
}

export function Navbar({ user }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const navLinks = getNavLinks(user)
  const initials = user?.name
    ?.split(" ")
    .slice(0, 2)
    .map((name) => name[0])
    .join("")
    .toUpperCase()

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-sm">
              <Scale className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-lg tracking-tight">
              Hamu <span className="text-primary">Brasil</span>
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-0.5 flex-1 justify-center">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="flex items-center gap-1.5 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors"
              >
                <link.icon className="w-3.5 h-3.5" />
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Side */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            {/* Global Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar processos, prazos..."
                className="pl-9 pr-10 py-1.5 text-sm bg-muted border border-border rounded-lg w-60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
              />
              <kbd className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] text-muted-foreground bg-background border border-border rounded px-1 py-0.5">
                ⌘K
              </kbd>
            </div>

            {/* Company / unit selector */}
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-border rounded-lg hover:bg-secondary transition-colors">
              <Building2 className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">Unidade:</span>
              <span className="text-sm font-medium text-foreground">Matriz SP</span>
              <ChevronDown className="w-3 h-3 text-muted-foreground" />
            </button>

            {/* Notifications */}
            <button className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-secondary transition-colors" aria-label="Notificações">
              <Bell className="w-4.5 h-4.5 text-muted-foreground" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-status-critical rounded-full border border-card" />
            </button>

            {user ? (
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-secondary transition-colors">
                  <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center text-[11px] font-bold text-primary-foreground">
                    {initials ?? "US"}
                  </div>
                  <div className="text-left">
                    <span className="block text-sm font-medium text-foreground leading-none">{user.name}</span>
                    <span className="text-[11px] text-muted-foreground">{user.role}</span>
                  </div>
                  <ChevronDown className="w-3 h-3 text-muted-foreground" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    window.location.href = "/api/logout"
                  }}
                  className="px-3 py-1.5 text-sm border border-border rounded-lg hover:bg-secondary transition-colors"
                >
                  Sair
                </button>
              </div>
            ) : (
              <Link href="/login" className="px-3 py-1.5 text-sm border border-border rounded-lg hover:bg-secondary transition-colors">
                Entrar
              </Link>
            )}
          </div>

          {/* Mobile menu toggle */}
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-border bg-card px-4 py-3 space-y-0.5">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar processos, prazos..."
              className="pl-9 pr-4 py-2 text-sm bg-muted border border-border rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className="flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-secondary rounded-md transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              <link.icon className="w-4 h-4" />
              {link.label}
            </Link>
          ))}

          {user ? (
            <button
              type="button"
              onClick={() => {
                window.location.href = "/api/logout"
              }}
              className="w-full mt-3 px-3 py-2 text-sm border border-border rounded-lg hover:bg-secondary transition-colors text-left"
            >
              Sair ({user.name})
            </button>
          ) : (
            <Link
              href="/login"
              className="block mt-3 px-3 py-2 text-sm border border-border rounded-lg hover:bg-secondary transition-colors"
              onClick={() => setMobileOpen(false)}
            >
              Entrar
            </Link>
          )}
        </div>
      )}
    </nav>
  )
}
