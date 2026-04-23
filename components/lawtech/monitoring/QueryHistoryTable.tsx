import { CheckCircle2, XCircle, Clock } from "lucide-react"

export interface QueryHistoryEntry {
  id: string
  executedAt: Date
  status: "SUCCESS" | "FAILURE" | "IN_PROGRESS"
  processesFound: number
  movementsFound: number
  errorMessage: string | null
}

interface Props {
  entries: QueryHistoryEntry[]
}

function StatusIcon({ status }: { status: QueryHistoryEntry["status"] }) {
  if (status === "SUCCESS") return <CheckCircle2 className="h-4 w-4 text-emerald-500" />
  if (status === "FAILURE") return <XCircle className="h-4 w-4 text-destructive" />
  return <Clock className="h-4 w-4 text-muted-foreground animate-pulse" />
}

const STATUS_LABELS: Record<QueryHistoryEntry["status"], string> = {
  SUCCESS: "Sucesso",
  FAILURE: "Falha",
  IN_PROGRESS: "Em andamento",
}

export function QueryHistoryTable({ entries }: Props) {
  if (entries.length === 0) {
    return (
      <p className="py-6 text-center text-sm text-muted-foreground">
        Nenhuma consulta realizada ainda.
      </p>
    )
  }

  return (
    <div className="rounded-lg border border-border overflow-hidden">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Data/Hora</th>
            <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Processos</th>
            <th className="px-4 py-3 text-right font-medium text-muted-foreground">Movimentações</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry) => (
            <tr key={entry.id} className="border-t border-border hover:bg-muted/20">
              <td className="px-4 py-3 text-xs text-muted-foreground">
                {new Date(entry.executedAt).toLocaleString("pt-BR")}
              </td>
              <td className="px-4 py-3">
                <div className="flex items-center gap-2">
                  <StatusIcon status={entry.status} />
                  <span>{STATUS_LABELS[entry.status]}</span>
                  {entry.errorMessage && (
                    <span className="text-xs text-destructive ml-1" title={entry.errorMessage}>
                      ({entry.errorMessage.slice(0, 40)}…)
                    </span>
                  )}
                </div>
              </td>
              <td className="px-4 py-3 text-right tabular-nums">{entry.processesFound}</td>
              <td className="px-4 py-3 text-right tabular-nums">{entry.movementsFound}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
