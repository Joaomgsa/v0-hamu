import { AlertTriangle } from "lucide-react"

interface Props {
  current: number
  max: number
}

/**
 * Banner de aviso quando o limite de entidades monitoradas é atingido.
 * Não renderiza nada enquanto current < max.
 */
export function PlanLimitBanner({ current, max }: Props) {
  if (current < max) return null

  return (
    <div
      role="alert"
      className="flex items-start gap-3 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
      <div className="space-y-1">
        <p className="font-medium text-foreground">
          Limite do plano atingido ({current}/{max} entidades)
        </p>
        <p className="text-muted-foreground">
          Para adicionar mais monitoramentos, faça upgrade do seu plano.
        </p>
      </div>
    </div>
  )
}
