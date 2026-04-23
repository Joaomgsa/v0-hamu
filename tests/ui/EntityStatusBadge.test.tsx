// @vitest-environment happy-dom
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { EntityStatusBadge, type EntityStatus } from "@/components/lawtech/monitoring/EntityStatusBadge"

const CASES: Array<{ status: EntityStatus; expectedLabel: string }> = [
  { status: "PENDING_FIRST_QUERY", expectedLabel: "Aguardando" },
  { status: "ACTIVE", expectedLabel: "Ativo" },
  { status: "PAUSED", expectedLabel: "Pausado" },
  { status: "QUERY_FAILED", expectedLabel: "Falha" },
]

describe("EntityStatusBadge", () => {
  for (const { status, expectedLabel } of CASES) {
    it(`exibe "${expectedLabel}" para status ${status}`, () => {
      render(<EntityStatusBadge status={status} />)
      expect(screen.queryByText(expectedLabel)).not.toBeNull()
    })
  }

  it("aceita className extra sem quebrar", () => {
    const { container } = render(
      <EntityStatusBadge status="ACTIVE" className="custom-class" />,
    )
    expect(container.querySelector(".custom-class")).not.toBeNull()
  })
})
