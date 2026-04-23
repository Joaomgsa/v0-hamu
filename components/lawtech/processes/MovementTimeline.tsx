import { Clock } from "lucide-react"
import type { ProcessMovementSummary } from "@/lib/services/processes/process.service"

interface Props {
  movements: ProcessMovementSummary[]
}

export function MovementTimeline({ movements }: Props) {
  if (movements.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">
        Nenhuma movimentação registrada.
      </p>
    )
  }

  return (
    <ol className="relative border-l border-border space-y-6 ml-3">
      {movements.map((m) => (
        <li key={m.id} className="ml-6">
          <span className="absolute -left-3 flex h-6 w-6 items-center justify-center rounded-full bg-muted border border-border">
            <Clock className="h-3 w-3 text-muted-foreground" />
          </span>
          <div className="rounded-lg border border-border bg-card p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-medium text-muted-foreground">{m.type}</span>
              <time className="text-xs text-muted-foreground">
                {new Date(m.date).toLocaleDateString("pt-BR")}
              </time>
            </div>
            <p className="text-sm text-foreground">{m.description}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}
