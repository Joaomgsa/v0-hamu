"use client"

import { useState } from "react"
import { FileText, Activity, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"

export interface AlertData {
  id: string
  type: "NEW_PROCESS" | "NEW_MOVEMENT"
  cnjNumber: string
  tribunal: string | null
  vara: string | null
  distributionDate: Date | null
  movementDate: Date | null
  movementType: string | null
  movementContent: string | null
  linkedProcessId: string | null
  createdAt: Date
}

interface Props {
  alert: AlertData
  onMarkRead: (alertId: string) => Promise<{ ok: boolean }>
}

export function AlertCard({ alert, onMarkRead }: Props) {
  const [marking, setMarking] = useState(false)
  const [done, setDone] = useState(false)

  async function handleMarkRead() {
    setMarking(true)
    try {
      const result = await onMarkRead(alert.id)
      if (result.ok) setDone(true)
    } finally {
      setMarking(false)
    }
  }

  if (done) return null

  const isNewProcess = alert.type === "NEW_PROCESS"
  const icon = isNewProcess ? (
    <FileText className="h-4 w-4 text-primary" />
  ) : (
    <Activity className="h-4 w-4 text-amber-500" />
  )

  return (
    <div className="rounded-lg border border-border bg-card p-4 space-y-2">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium">
            {isNewProcess ? "Novo processo" : "Nova movimentação"}
          </span>
        </div>
        <span className="text-xs text-muted-foreground shrink-0">
          {new Date(alert.createdAt).toLocaleString("pt-BR")}
        </span>
      </div>

      <p className="font-mono text-xs text-muted-foreground">{alert.cnjNumber}</p>

      {alert.tribunal && (
        <p className="text-xs text-muted-foreground">
          {alert.tribunal}{alert.vara ? ` — ${alert.vara}` : ""}
        </p>
      )}

      {!isNewProcess && alert.movementType && (
        <p className="text-xs">
          <span className="font-medium">{alert.movementType}</span>
          {alert.movementContent && (
            <span className="text-muted-foreground ml-1">— {alert.movementContent}</span>
          )}
        </p>
      )}

      <div className="flex items-center gap-2 pt-1">
        <Button
          variant="outline"
          size="sm"
          onClick={handleMarkRead}
          disabled={marking}
        >
          {marking ? "Marcando…" : "Marcar como lido"}
        </Button>

        {isNewProcess && (
          <Button variant="ghost" size="sm" asChild>
            <a
              href={`/cases/new?cnj=${encodeURIComponent(alert.cnjNumber)}&tribunal=${encodeURIComponent(alert.tribunal ?? "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink />
              Cadastrar processo
            </a>
          </Button>
        )}
      </div>
    </div>
  )
}
