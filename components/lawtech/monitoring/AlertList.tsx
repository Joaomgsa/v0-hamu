"use client"

import { useState, useEffect, useCallback } from "react"
import { Bell } from "lucide-react"
import { AlertCard, type AlertData } from "./AlertCard"

interface Props {
  initialAlerts: AlertData[]
  onFetch: () => Promise<AlertData[]>
  onMarkRead: (alertId: string) => Promise<{ ok: boolean }>
  /** Intervalo de polling em ms. Padrão: 30 000 (30s). */
  pollInterval?: number
}

/**
 * Lista de alertas não lidos com polling automático a cada 30s.
 */
export function AlertList({ initialAlerts, onFetch, onMarkRead, pollInterval = 30_000 }: Props) {
  const [alerts, setAlerts] = useState<AlertData[]>(initialAlerts)

  const fetchAlerts = useCallback(async () => {
    try {
      const fresh = await onFetch()
      setAlerts(fresh)
    } catch {
      // Polling silently fails; next tick will retry
    }
  }, [onFetch])

  useEffect(() => {
    const id = setInterval(fetchAlerts, pollInterval)
    return () => clearInterval(id)
  }, [fetchAlerts, pollInterval])

  if (alerts.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 py-10 text-muted-foreground">
        <Bell className="h-8 w-8 opacity-30" />
        <p className="text-sm">Nenhum alerta pendente.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        {alerts.length} alerta{alerts.length !== 1 ? "s" : ""} não lido{alerts.length !== 1 ? "s" : ""}
      </p>
      {alerts.map((alert) => (
        <AlertCard key={alert.id} alert={alert} onMarkRead={onMarkRead} />
      ))}
    </div>
  )
}
