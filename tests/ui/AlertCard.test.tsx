// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest"
import { render, screen, fireEvent, waitFor } from "@testing-library/react"
import { AlertCard, type AlertData } from "@/components/lawtech/monitoring/AlertCard"

const BASE_ALERT: AlertData = {
  id: "alert-1",
  type: "NEW_PROCESS",
  cnjNumber: "0001234-12.2024.5.15.0001",
  tribunal: "TRT-15",
  vara: "1ª Vara do Trabalho",
  distributionDate: new Date("2024-01-15"),
  movementDate: null,
  movementType: null,
  movementContent: null,
  linkedProcessId: null,
  createdAt: new Date("2024-01-20"),
}

describe("AlertCard — NEW_PROCESS", () => {
  it("exibe o número CNJ", () => {
    render(<AlertCard alert={BASE_ALERT} onMarkRead={vi.fn().mockResolvedValue({ ok: true })} />)
    expect(screen.queryByText("0001234-12.2024.5.15.0001")).not.toBeNull()
  })

  it("exibe tribunal e vara", () => {
    render(<AlertCard alert={BASE_ALERT} onMarkRead={vi.fn().mockResolvedValue({ ok: true })} />)
    expect(screen.queryByText(/TRT-15/)).not.toBeNull()
    expect(screen.queryByText(/1ª Vara/)).not.toBeNull()
  })

  it("exibe botão 'Marcar como lido'", () => {
    render(<AlertCard alert={BASE_ALERT} onMarkRead={vi.fn().mockResolvedValue({ ok: true })} />)
    expect(screen.queryByText(/marcar como lido/i)).not.toBeNull()
  })

  it("chama onMarkRead ao clicar no botão", async () => {
    const onMarkRead = vi.fn().mockResolvedValue({ ok: true })
    render(<AlertCard alert={BASE_ALERT} onMarkRead={onMarkRead} />)
    fireEvent.click(screen.getByText(/marcar como lido/i))
    await waitFor(() => expect(onMarkRead).toHaveBeenCalledWith("alert-1"))
  })

  it("desaparece após marcar como lido", async () => {
    const onMarkRead = vi.fn().mockResolvedValue({ ok: true })
    const { container } = render(<AlertCard alert={BASE_ALERT} onMarkRead={onMarkRead} />)
    fireEvent.click(screen.getByText(/marcar como lido/i))
    await waitFor(() => expect(container.firstChild).toBeNull())
  })
})

describe("AlertCard — NEW_MOVEMENT", () => {
  const movementAlert: AlertData = {
    ...BASE_ALERT,
    id: "alert-2",
    type: "NEW_MOVEMENT",
    movementType: "Despacho",
    movementContent: "Cite-se o réu.",
    movementDate: new Date("2024-01-20"),
  }

  it("exibe tipo da movimentação", () => {
    render(<AlertCard alert={movementAlert} onMarkRead={vi.fn().mockResolvedValue({ ok: true })} />)
    expect(screen.queryByText("Despacho")).not.toBeNull()
  })

  it("exibe conteúdo da movimentação", () => {
    render(<AlertCard alert={movementAlert} onMarkRead={vi.fn().mockResolvedValue({ ok: true })} />)
    expect(screen.queryByText(/Cite-se o réu/)).not.toBeNull()
  })
})
