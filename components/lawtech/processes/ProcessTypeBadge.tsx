import { Badge } from "@/components/ui/badge"

export type ProcessType =
  | "RECLAMACAO_TRABALHISTA"
  | "DISSIDIO_COLETIVO"
  | "ACAO_CIVIL_PUBLICA"
  | "OUTRO"

const TYPE_LABELS: Record<ProcessType, string> = {
  RECLAMACAO_TRABALHISTA: "Reclamação Trabalhista",
  DISSIDIO_COLETIVO: "Dissídio Coletivo",
  ACAO_CIVIL_PUBLICA: "Ação Civil Pública",
  OUTRO: "Outro",
}

interface Props {
  type: ProcessType
  className?: string
}

export function ProcessTypeBadge({ type, className }: Props) {
  return (
    <Badge variant="outline" className={className}>
      {TYPE_LABELS[type]}
    </Badge>
  )
}
