"use client"

import { useState } from "react"
import Link from "next/link"
import { MoreHorizontal, Eye, Pencil, Archive } from "lucide-react"
import { ProcessStatusBadge } from "./ProcessStatusBadge"
import { ProcessTypeBadge } from "./ProcessTypeBadge"
import type { ProcessStatus, ProcessType } from "@/lib/services/processes/process.service"

export interface ProcessRow {
  id: string
  cnjNumber: string
  title: string
  type: ProcessType
  status: ProcessStatus
  tribunal: string | null
  claimantName: string | null
  nextDeadline: Date | null
  createdAt: Date
}

interface Props {
  process: ProcessRow
  canEdit: boolean
  onArchive: (id: string) => Promise<{ ok: boolean; error?: string }>
}

export function ProcessRow({ process, canEdit, onArchive }: Props) {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleArchive() {
    setLoading(true)
    setOpen(false)
    await onArchive(process.id)
    setLoading(false)
  }

  return (
    <tr className="border-b border-border last:border-0 hover:bg-muted/30">
      <td className="px-4 py-3">
        <Link href={`/cases/${process.id}`} className="font-mono text-xs text-primary hover:underline">
          {process.cnjNumber}
        </Link>
      </td>
      <td className="px-4 py-3 text-sm max-w-xs truncate">{process.title}</td>
      <td className="px-4 py-3">
        <ProcessTypeBadge type={process.type} />
      </td>
      <td className="px-4 py-3">
        <ProcessStatusBadge status={process.status} />
      </td>
      <td className="px-4 py-3 text-sm text-muted-foreground">{process.tribunal ?? "—"}</td>
      <td className="px-4 py-3 text-sm text-muted-foreground">
        {process.nextDeadline ? new Date(process.nextDeadline).toLocaleDateString("pt-BR") : "—"}
      </td>
      <td className="px-4 py-3 relative">
        <button
          onClick={() => setOpen((v) => !v)}
          disabled={loading}
          className="rounded p-1 hover:bg-muted disabled:opacity-40"
          aria-label="Ações"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>

        {open && (
          <div className="absolute right-4 top-8 z-10 min-w-36 rounded-md border border-border bg-popover shadow-md py-1">
            <Link
              href={`/cases/${process.id}`}
              className="flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-muted"
              onClick={() => setOpen(false)}
            >
              <Eye className="h-3.5 w-3.5" />
              Ver detalhe
            </Link>
            {canEdit && (
              <>
                <Link
                  href={`/cases/${process.id}/edit`}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-muted"
                  onClick={() => setOpen(false)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Editar
                </Link>
                <button
                  onClick={handleArchive}
                  className="flex w-full items-center gap-2 px-3 py-1.5 text-sm hover:bg-muted text-destructive"
                >
                  <Archive className="h-3.5 w-3.5" />
                  Arquivar
                </button>
              </>
            )}
          </div>
        )}
      </td>
    </tr>
  )
}
