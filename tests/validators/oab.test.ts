import { describe, it, expect } from "vitest"
import { isValidOAB, formatOAB, maskOAB } from "../../lib/validators/oab"

const ALL_UFS = [
  "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO",
  "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR",
  "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO",
]

describe("isValidOAB", () => {
  it("aceita OABs com todas as 27 UFs", () => {
    for (const uf of ALL_UFS) {
      expect(isValidOAB(`123456/${uf}`), `UF: ${uf}`).toBe(true)
    }
  })

  it("aceita OABs com UF em minúsculas (case-insensitive)", () => {
    expect(isValidOAB("123456/sp")).toBe(true)
    expect(isValidOAB("654321/rj")).toBe(true)
    expect(isValidOAB("100000/mg")).toBe(true)
  })

  it("rejeita UF inexistente", () => {
    expect(isValidOAB("123456/XX")).toBe(false)
    expect(isValidOAB("123456/ZZ")).toBe(false)
    expect(isValidOAB("123456/BR")).toBe(false)
  })

  it("rejeita formatos inválidos", () => {
    expect(isValidOAB("123456")).toBe(false)
    expect(isValidOAB("SP/123456")).toBe(false)
    expect(isValidOAB("123456-SP")).toBe(false)
    expect(isValidOAB("")).toBe(false)
    expect(isValidOAB("123456/SPX")).toBe(false)
  })
})

describe("formatOAB", () => {
  it("normaliza UF para maiúsculas", () => {
    expect(formatOAB("123456/sp")).toBe("123456/SP")
    expect(formatOAB("654321/rj")).toBe("654321/RJ")
  })

  it("mantém número intacto", () => {
    expect(formatOAB("123456/SP")).toBe("123456/SP")
    expect(formatOAB("1/SP")).toBe("1/SP")
  })
})

describe("maskOAB", () => {
  it("mascara os dígitos iniciais mantendo os últimos 3 e a UF", () => {
    expect(maskOAB("123456/SP")).toBe("***456/SP")
    expect(maskOAB("654321/RJ")).toBe("***321/RJ")
  })

  it("normaliza case antes de mascarar", () => {
    expect(maskOAB("123456/sp")).toBe("***456/SP")
  })

  it("lida com números curtos", () => {
    expect(maskOAB("456/SP")).toBe("456/SP")
    expect(maskOAB("56/SP")).toBe("56/SP")
  })
})
