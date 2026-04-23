// @vitest-environment happy-dom
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { QueryHistoryTable, type QueryHistoryEntry } from "@/components/lawtech/monitoring/QueryHistoryTable"

const ENTRY: QueryHistoryEntry = {
  id: "hist-1",
  executedAt: new Date("2024-03-01T10:00:00Z"),
  status: "SUCCESS",
  processesFound: 3,
  movementsFound: 7,
  errorMessage: null,
}

describe("QueryHistoryTable", () => {
  it("exibe mensagem vazia quando não há entradas", () => {
    render(<QueryHistoryTable entries={[]} />)
    expect(screen.queryByText(/nenhuma consulta/i)).not.toBeNull()
  })

  it("exibe linha por entrada", () => {
    render(<QueryHistoryTable entries={[ENTRY]} />)
    expect(screen.queryByText("Sucesso")).not.toBeNull()
    expect(screen.queryByText("3")).not.toBeNull()
    expect(screen.queryByText("7")).not.toBeNull()
  })

  it("exibe 'Falha' para status FAILURE", () => {
    render(<QueryHistoryTable entries={[{ ...ENTRY, status: "FAILURE", errorMessage: "Timeout" }]} />)
    expect(screen.queryByText("Falha")).not.toBeNull()
  })

  it("exibe 'Em andamento' para status IN_PROGRESS", () => {
    render(<QueryHistoryTable entries={[{ ...ENTRY, status: "IN_PROGRESS" }]} />)
    expect(screen.queryByText("Em andamento")).not.toBeNull()
  })

  it("renderiza múltiplas entradas", () => {
    const entries: QueryHistoryEntry[] = [
      ENTRY,
      { ...ENTRY, id: "hist-2", status: "FAILURE", processesFound: 0 },
      { ...ENTRY, id: "hist-3", status: "IN_PROGRESS" },
    ]
    render(<QueryHistoryTable entries={entries} />)
    expect(screen.queryByText("Sucesso")).not.toBeNull()
    expect(screen.queryByText("Falha")).not.toBeNull()
    expect(screen.queryByText("Em andamento")).not.toBeNull()
  })
})
