import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type ProcessStatus = "EM_ANDAMENTO" | "AGUARDANDO" | "SUSPENSO" | "ENCERRADO" | "ARQUIVADO"

interface StatusConfig {
  label: string
  variant: "default" | "secondary" | "outline" | "destructive"
  className?: string
}

const STATUS_CONFIG: Record<ProcessStatus, StatusConfig> = {
  EM_ANDAMENTO: {
    label: "Em Andamento",
    variant: "default",
    className: "bg-blue-600 border-transparent text-white",
  },
  AGUARDANDO: {
    label: "Aguardando",
    variant: "default",
    className: "bg-amber-500 border-transparent text-white",
  },
  SUSPENSO: {
    label: "Suspenso",
    variant: "default",
    className: "bg-orange-500 border-transparent text-white",
  },
  ENCERRADO: {
    label: "Encerrado",
    variant: "outline",
  },
  ARQUIVADO: {
    label: "Arquivado",
    variant: "secondary",
  },
}

interface Props {
  status: ProcessStatus
  className?: string
}

export function ProcessStatusBadge({ status, className }: Props) {
  const config = STATUS_CONFIG[status]
  return (
    <Badge variant={config.variant} className={cn(config.className, className)}>
      {config.label}
    </Badge>
  )
}
