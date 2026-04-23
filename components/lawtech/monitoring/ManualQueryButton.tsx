"use client"

import { useState } from "react"
import { RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Props {
  entityId: string
  onQuery: (entityId: string) => Promise<{ ok: boolean; error?: string }>
}

/**
 * Botão para enfileirar consulta manual de alta prioridade.
 * Confirma o enfileiramento em < 1s via resposta imediata da API (job fica PENDING).
 */
export function ManualQueryButton({ entityId, onQuery }: Props) {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function handleClick() {
    setLoading(true)
    setMessage(null)
    try {
      const result = await onQuery(entityId)
      setMessage(result.ok ? "Consulta enfileirada!" : (result.error ?? "Erro ao enfileirar"))
    } finally {
      setLoading(false)
      setTimeout(() => setMessage(null), 3000)
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={handleClick}
        disabled={loading}
        aria-label="Consultar agora"
      >
        <RefreshCw className={loading ? "animate-spin" : ""} />
        {loading ? "Enfileirando…" : "Consultar agora"}
      </Button>
      {message && (
        <span className="text-xs text-muted-foreground">{message}</span>
      )}
    </div>
  )
}
