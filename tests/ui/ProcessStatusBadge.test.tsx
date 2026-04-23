// @vitest-environment happy-dom
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import {
  ProcessStatusBadge,
  type ProcessStatus,
} from "@/components/lawtech/processes/ProcessStatusBadge"

const CASES: Array<{ status: ProcessStatus; expectedLabel: string; expectedClass?: string }> = [
  { status: "EM_ANDAMENTO", expectedLabel: "Em Andamento", expectedClass: "bg-blue-600" },
  { status: "AGUARDANDO", expectedLabel: "Aguardando", expectedClass: "bg-amber-500" },
  { status: "SUSPENSO", expectedLabel: "Suspenso", expectedClass: "bg-orange-500" },
  { status: "ENCERRADO", expectedLabel: "Encerrado" },
  { status: "ARQUIVADO", expectedLabel: "Arquivado" },
]

describe("ProcessStatusBadge", () => {
  for (const { status, expectedLabel } of CASES) {
    it(`exibe "${expectedLabel}" para status ${status}`, () => {
      render(<ProcessStatusBadge status={status} />)
      expect(screen.queryByText(expectedLabel)).not.toBeNull()
    })
  }

  it("aceita className extra sem quebrar", () => {
    const { container } = render(
      <ProcessStatusBadge status="EM_ANDAMENTO" className="custom-class" />,
    )
    expect(container.querySelector(".custom-class")).not.toBeNull()
  })
})
