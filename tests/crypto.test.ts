import { describe, it, expect, beforeEach, afterEach } from "vitest"
import { encrypt, decrypt, hashIdentifier } from "../lib/crypto"

const VALID_KEY = "0000000000000000000000000000000000000000000000000000000000000000"

describe("encrypt / decrypt", () => {
  beforeEach(() => {
    process.env.ENCRYPTION_KEY = VALID_KEY
  })

  it("encrypt → decrypt retorna o valor original", () => {
    const plaintext = "529.982.247-25"
    const ciphertext = encrypt(plaintext)
    expect(decrypt(ciphertext)).toBe(plaintext)
  })

  it("funciona com strings arbitrárias (OAB, e-mail, etc.)", () => {
    const values = ["123456/SP", "test@example.com", "Hello, World!"]
    for (const v of values) {
      expect(decrypt(encrypt(v))).toBe(v)
    }
  })

  it("gera IVs diferentes a cada chamada (sem repetição)", () => {
    const plaintext = "mesmo-input"
    const c1 = encrypt(plaintext)
    const c2 = encrypt(plaintext)
    const c3 = encrypt(plaintext)

    expect(c1).not.toBe(c2)
    expect(c2).not.toBe(c3)
    expect(c1).not.toBe(c3)
  })

  it("ciphertext tem o formato iv:authTag:ciphertext", () => {
    const ciphertext = encrypt("test")
    const parts = ciphertext.split(":")
    expect(parts).toHaveLength(3)

    // IV = 12 bytes = 24 hex chars; authTag = 16 bytes = 32 hex chars
    expect(parts[0]).toHaveLength(24)
    expect(parts[1]).toHaveLength(32)
    expect(parts[2].length).toBeGreaterThan(0)
  })

  it("lança erro com chave inválida (comprimento errado)", () => {
    process.env.ENCRYPTION_KEY = "chave-invalida"
    expect(() => encrypt("test")).toThrow()
  })

  it("lança erro quando ENCRYPTION_KEY não está definida", () => {
    delete process.env.ENCRYPTION_KEY
    expect(() => encrypt("test")).toThrow()
  })

  it("decrypt lança erro em ciphertext adulterado", () => {
    process.env.ENCRYPTION_KEY = VALID_KEY
    const ciphertext = encrypt("original")
    const parts = ciphertext.split(":")
    // Adultera o ciphertext
    const tampered = [parts[0], parts[1], "ff".repeat(parts[2].length / 2)].join(":")
    expect(() => decrypt(tampered)).toThrow()
  })

  it("decrypt lança erro com formato inválido", () => {
    expect(() => decrypt("apenas-uma-parte")).toThrow()
    expect(() => decrypt("a:b")).toThrow()
  })
})

describe("hashIdentifier", () => {
  it("é determinístico: mesmo input gera mesmo hash", () => {
    const value = "529.982.247-25"
    expect(hashIdentifier(value)).toBe(hashIdentifier(value))
  })

  it("inputs diferentes geram hashes diferentes", () => {
    expect(hashIdentifier("cpf-1")).not.toBe(hashIdentifier("cpf-2"))
  })

  it("retorna hash SHA-256 em hex (64 caracteres)", () => {
    const hash = hashIdentifier("test")
    expect(hash).toHaveLength(64)
    expect(/^[0-9a-f]+$/.test(hash)).toBe(true)
  })

  it("não depende de ENCRYPTION_KEY", () => {
    delete process.env.ENCRYPTION_KEY
    expect(() => hashIdentifier("test")).not.toThrow()
    expect(hashIdentifier("test")).toHaveLength(64)
  })
})
