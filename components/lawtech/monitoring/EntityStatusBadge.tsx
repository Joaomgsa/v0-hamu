import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export type EntityStatus = "PENDING_FIRST_QUERY" | "ACTIVE" | "PAUSED" | "QUERY_FAILED"

interface StatusConfig {
  label: string
  variant: "default" | "secondary" | "outline" | "destructive"
  className?: string
}

const STATUS_CONFIG: Record<EntityStatus, StatusConfig> = {
  PENDING_FIRST_QUERY: {
    label: "Aguardando",
    variant: "secondary",
    className: "text-muted-foreground",
  },
  ACTIVE: {
    label: "Ativo",
    variant: "default",
    className: "bg-emerald-600 border-transparent text-white",
  },
  PAUSED: {
    label: "Pausado",
    variant: "outline",
  },
  QUERY_FAILED: {
    label: "Falha",
    variant: "destructive",
  },
}

interface Props {
  status: EntityStatus
  className?: string
}

export function EntityStatusBadge({ status, className }: Props) {
  const config = STATUS_CONFIG[status]
  return (
    <Badge
      variant={config.variant}
      className={cn(config.className, className)}
    >
      {config.label}
    </Badge>
  )
}
