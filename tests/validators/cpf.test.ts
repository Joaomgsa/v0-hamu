import { describe, it, expect } from "vitest"
import { isValidCPF, formatCPF, maskCPF } from "../../lib/validators/cpf"

describe("isValidCPF", () => {
  it("aceita CPFs válidos conhecidos", () => {
    expect(isValidCPF("529.982.247-25")).toBe(true)
    expect(isValidCPF("52998224725")).toBe(true)
    expect(isValidCPF("111.444.777-35")).toBe(true)
    expect(isValidCPF("11144477735")).toBe(true)
  })

  it("rejeita sequências de dígitos iguais", () => {
    expect(isValidCPF("000.000.000-00")).toBe(false)
    expect(isValidCPF("111.111.111-11")).toBe(false)
    expect(isValidCPF("222.222.222-22")).toBe(false)
    expect(isValidCPF("99999999999")).toBe(false)
  })

  it("rejeita CPF com comprimento inválido", () => {
    expect(isValidCPF("123")).toBe(false)
    expect(isValidCPF("")).toBe(false)
    expect(isValidCPF("123456789012")).toBe(false)
  })

  it("rejeita dígitos verificadores incorretos", () => {
    expect(isValidCPF("529.982.247-26")).toBe(false)
    expect(isValidCPF("111.444.777-36")).toBe(false)
    expect(isValidCPF("529.982.247-00")).toBe(false)
  })

  it("aceita CPF sem máscara", () => {
    expect(isValidCPF("52998224725")).toBe(true)
  })
})

describe("formatCPF", () => {
  it("formata CPF sem máscara para 000.000.000-00", () => {
    expect(formatCPF("52998224725")).toBe("529.982.247-25")
  })

  it("reformata CPF já formatado", () => {
    expect(formatCPF("529.982.247-25")).toBe("529.982.247-25")
  })
})

describe("maskCPF", () => {
  it("mascara primeiro e último bloco para LGPD", () => {
    expect(maskCPF("529.982.247-25")).toBe("***.982.247-**")
    expect(maskCPF("52998224725")).toBe("***.982.247-**")
  })

  it("mantém o bloco central visível", () => {
    const masked = maskCPF("111.444.777-35")
    expect(masked).toBe("***.444.777-**")
    expect(masked).toContain("***")
    expect(masked).toContain("-**")
  })
})
