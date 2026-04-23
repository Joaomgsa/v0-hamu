"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { MonitoringEntityRow, type EntityRow } from "./MonitoringEntityRow"
import type { EntityStatus } from "./EntityStatusBadge"

interface Props {
  entities: EntityRow[]
  total: number
  page: number
  pages: number
  canManage: boolean
  onPause: (id: string) => Promise<{ ok: boolean }>
  onResume: (id: string) => Promise<{ ok: boolean }>
  onDelete: (id: string) => Promise<{ ok: boolean }>
  onQuery: (id: string) => Promise<{ ok: boolean }>
  onPageChange?: (page: number) => void
  onFilterChange?: (type?: "CPF" | "OAB", status?: EntityStatus) => void
}

const TYPE_OPTIONS: Array<{ value: "CPF" | "OAB" | ""; label: string }> = [
  { value: "", label: "Todos os tipos" },
  { value: "CPF", label: "CPF" },
  { value: "OAB", label: "OAB" },
]

const STATUS_OPTIONS: Array<{ value: EntityStatus | ""; label: string }> = [
  { value: "", label: "Todos os status" },
  { value: "PENDING_FIRST_QUERY", label: "Aguardando" },
  { value: "ACTIVE", label: "Ativo" },
  { value: "PAUSED", label: "Pausado" },
  { value: "QUERY_FAILED", label: "Falha" },
]

export function MonitoringList({
  entities,
  total,
  page,
  pages,
  canManage,
  onPause,
  onResume,
  onDelete,
  onQuery,
  onPageChange,
  onFilterChange,
}: Props) {
  const [typeFilter, setTypeFilter] = useState<"CPF" | "OAB" | "">("")
  const [statusFilter, setStatusFilter] = useState<EntityStatus | "">("")

  function handleTypeChange(value: "CPF" | "OAB" | "") {
    setTypeFilter(value)
    onFilterChange?.(value || undefined, statusFilter || undefined)
  }

  function handleStatusChange(value: EntityStatus | "") {
    setStatusFilter(value)
    onFilterChange?.(typeFilter || undefined, value || undefined)
  }

  return (
    <div className="space-y-4">
      {/* Filtros */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <span className="sr-only">Busca não implementada no MVP</span>
        </div>

        <select
          value={typeFilter}
          onChange={(e) => handleTypeChange(e.target.value as "CPF" | "OAB" | "")}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-sm"
          aria-label="Filtrar por tipo"
        >
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => handleStatusChange(e.target.value as EntityStatus | "")}
          className="rounded-md border border-border bg-background px-3 py-1.5 text-sm"
          aria-label="Filtrar por status"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Tabela */}
      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Identificador</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tipo</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Criado em</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ações</th>
            </tr>
          </thead>
          <tbody>
            {entities.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                  Nenhuma entidade monitorada encontrada.
                </td>
              </tr>
            ) : (
              entities.map((entity) => (
                <MonitoringEntityRow
                  key={entity.id}
                  entity={entity}
                  canManage={canManage}
                  onPause={onPause}
                  onResume={onResume}
                  onDelete={onDelete}
                  onQuery={onQuery}
                  detailHref={`/cases/monitoring/${entity.id}`}
                />
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Paginação */}
      {pages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {total} entidade{total !== 1 ? "s" : ""}
          </span>
          <div className="flex gap-1">
            <button
              onClick={() => onPageChange?.(page - 1)}
              disabled={page === 1}
              className="rounded-md border border-border px-3 py-1.5 disabled:opacity-40 hover:bg-muted"
            >
              Anterior
            </button>
            <span className="px-3 py-1.5">
              {page}/{pages}
            </span>
            <button
              onClick={() => onPageChange?.(page + 1)}
              disabled={page === pages}
              className="rounded-md border border-border px-3 py-1.5 disabled:opacity-40 hover:bg-muted"
            >
              Próxima
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
