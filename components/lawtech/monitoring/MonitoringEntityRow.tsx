"use client"

import { useState } from "react"
import { MoreHorizontal, Pause, Play, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { EntityStatusBadge, type EntityStatus } from "./EntityStatusBadge"

export interface EntityRow {
  id: string
  type: "CPF" | "OAB"
  maskedIdentifier: string
  label: string | null
  status: EntityStatus
  createdAt: Date
}

interface Props {
  entity: EntityRow
  canManage: boolean
  onPause: (id: string) => Promise<{ ok: boolean }>
  onResume: (id: string) => Promise<{ ok: boolean }>
  onDelete: (id: string) => Promise<{ ok: boolean }>
  onQuery: (id: string) => Promise<{ ok: boolean }>
  detailHref: string
}

export function MonitoringEntityRow({
  entity,
  canManage,
  onPause,
  onResume,
  onDelete,
  onQuery,
  detailHref,
}: Props) {
  const [busy, setBusy] = useState(false)

  async function withBusy(fn: () => Promise<unknown>) {
    setBusy(true)
    try {
      await fn()
    } finally {
      setBusy(false)
    }
  }

  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/30 transition-colors">
      <td className="px-4 py-3">
        <a href={detailHref} className="font-mono text-sm text-foreground hover:text-primary">
          {entity.maskedIdentifier}
        </a>
        {entity.label && (
          <p className="text-xs text-muted-foreground mt-0.5">{entity.label}</p>
        )}
      </td>

      <td className="px-4 py-3">
        <span className="inline-flex items-center rounded-md border border-border px-1.5 py-0.5 text-xs font-medium">
          {entity.type}
        </span>
      </td>

      <td className="px-4 py-3">
        <EntityStatusBadge status={entity.status} />
      </td>

      <td className="px-4 py-3 text-xs text-muted-foreground">
        {new Date(entity.createdAt).toLocaleDateString("pt-BR")}
      </td>

      <td className="px-4 py-3">
        {canManage && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon-sm" disabled={busy} aria-label="Ações">
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => withBusy(() => onQuery(entity.id))}>
                Consultar agora
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {entity.status === "PAUSED" ? (
                <DropdownMenuItem onClick={() => withBusy(() => onResume(entity.id))}>
                  <Play className="text-emerald-500" />
                  Retomar
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={() => withBusy(() => onPause(entity.id))}>
                  <Pause />
                  Pausar
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onClick={() => withBusy(() => onDelete(entity.id))}
              >
                <Trash2 />
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </td>
    </tr>
  )
}
