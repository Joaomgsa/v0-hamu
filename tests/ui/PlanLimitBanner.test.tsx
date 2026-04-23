// @vitest-environment happy-dom
import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import { PlanLimitBanner } from "@/components/lawtech/monitoring/PlanLimitBanner"

describe("PlanLimitBanner", () => {
  it("não renderiza quando abaixo do limite", () => {
    const { container } = render(<PlanLimitBanner current={3} max={50} />)
    expect(container.firstChild).toBeNull()
  })

  it("não renderiza quando 1 abaixo do limite", () => {
    const { container } = render(<PlanLimitBanner current={49} max={50} />)
    expect(container.firstChild).toBeNull()
  })

  it("renderiza quando no limite exato", () => {
    render(<PlanLimitBanner current={50} max={50} />)
    expect(screen.queryByRole("alert")).not.toBeNull()
  })

  it("renderiza quando acima do limite", () => {
    render(<PlanLimitBanner current={55} max={50} />)
    expect(screen.queryByRole("alert")).not.toBeNull()
  })

  it("exibe a contagem atual/máximo", () => {
    render(<PlanLimitBanner current={50} max={50} />)
    const text = screen.queryByText(/50\/50/)
    expect(text).not.toBeNull()
  })

  it("exibe a palavra 'limite' no banner", () => {
    render(<PlanLimitBanner current={50} max={50} />)
    const el = screen.queryByText(/limite/i)
    expect(el).not.toBeNull()
  })
})
