"use client"

import { useState } from "react"
import { Search } from "lucide-react"
import { ProcessRow, type ProcessRow as ProcessRowType } from "./ProcessRow"
import type { ProcessStatus, ProcessType } from "@/lib/services/processes/process.service"

interface Props {
  processes: ProcessRowType[]
  total: number
  page: number
  pages: number
  canEdit: boolean
  onArchive: (id: string) => Promise<{ ok: boolean; error?: string }>
  onPageChange?: (page: number) => void
  onFilterChange?: (filters: { status?: ProcessStatus; type?: ProcessType; search?: string }) => void
}

const STATUS_OPTIONS: Array<{ value: ProcessStatus | ""; label: string }> = [
  { value: "", label: "Todos os status" },
  { value: "EM_ANDAMENTO", label: "Em Andamento" },
  { value: "AGUARDANDO", label: "Aguardando" },
  { value: "SUSPENSO", label: "Suspenso" },
  { value: "ENCERRADO", label: "Encerrado" },
  { value: "ARQUIVADO", label: "Arquivado" },
]

const TYPE_OPTIONS: Array<{ value: ProcessType | ""; label: string }> = [
  { value: "", label: "Todos os tipos" },
  { value: "RECLAMACAO_TRABALHISTA", label: "Reclamação Trabalhista" },
  { value: "DISSIDIO_COLETIVO", label: "Dissídio Coletivo" },
  { value: "ACAO_CIVIL_PUBLICA", label: "Ação Civil Pública" },
  { value: "OUTRO", label: "Outro" },
]

const selectClass = "rounded-md border border-border bg-background px-3 py-1.5 text-sm"

export function ProcessList({
  processes,
  total,
  page,
  pages,
  canEdit,
  onArchive,
  onPageChange,
  onFilterChange,
}: Props) {
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<ProcessStatus | "">("")
  const [typeFilter, setTypeFilter] = useState<ProcessType | "">("")

  function emitFilter(
    newSearch: string,
    newStatus: ProcessStatus | "",
    newType: ProcessType | "",
  ) {
    onFilterChange?.({
      search: newSearch || undefined,
      status: newStatus || undefined,
      type: newType || undefined,
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              emitFilter(e.target.value, statusFilter, typeFilter)
            }}
            placeholder="Buscar por título, CNJ, partes…"
            className="w-full rounded-md border border-border bg-background pl-9 pr-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            const v = e.target.value as ProcessStatus | ""
            setStatusFilter(v)
            emitFilter(search, v, typeFilter)
          }}
          className={selectClass}
          aria-label="Filtrar por status"
        >
          {STATUS_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => {
            const v = e.target.value as ProcessType | ""
            setTypeFilter(v)
            emitFilter(search, statusFilter, v)
          }}
          className={selectClass}
          aria-label="Filtrar por tipo"
        >
          {TYPE_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">CNJ</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Título</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tipo</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Status</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Tribunal</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Próx. Prazo</th>
              <th className="px-4 py-3 text-left font-medium text-muted-foreground">Ações</th>
            </tr>
          </thead>
          <tbody>
            {processes.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                  Nenhum processo encontrado.
                </td>
              </tr>
            ) : (
              processes.map((p) => (
                <ProcessRow key={p.id} process={p} canEdit={canEdit} onArchive={onArchive} />
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>
            {total} processo{total !== 1 ? "s" : ""}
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
