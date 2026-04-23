/**
 * Criptografia de dados pessoais em repouso.
 * AES-256-GCM com IV aleatório de 12 bytes.
 * Formato armazenado: `iv:authTag:ciphertext` (tudo em hex).
 */

import { createCipheriv, createDecipheriv, createHash, randomBytes } from "crypto"

function getKey(): Buffer {
  const hex = process.env.ENCRYPTION_KEY
  if (!hex || hex.length !== 64) {
    throw new Error(
      "ENCRYPTION_KEY inválida: deve ser uma string hex de 64 caracteres (32 bytes)"
    )
  }
  return Buffer.from(hex, "hex")
}

/**
 * Criptografa um texto com AES-256-GCM.
 * Retorna `iv:authTag:ciphertext` em hex.
 */
export function encrypt(plaintext: string): string {
  const key = getKey()
  const iv = randomBytes(12)

  const cipher = createCipheriv("aes-256-gcm", key, iv)
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ])
  const authTag = cipher.getAuthTag()

  return [iv.toString("hex"), authTag.toString("hex"), encrypted.toString("hex")].join(":")
}

/**
 * Descriptografa um valor produzido por `encrypt`.
 */
export function decrypt(ciphertext: string): string {
  const parts = ciphertext.split(":")
  if (parts.length !== 3) {
    throw new Error("Formato de ciphertext inválido: esperado iv:authTag:ciphertext")
  }

  const [ivHex, authTagHex, encryptedHex] = parts
  const key = getKey()
  const iv = Buffer.from(ivHex, "hex")
  const authTag = Buffer.from(authTagHex, "hex")
  const encrypted = Buffer.from(encryptedHex, "hex")

  const decipher = createDecipheriv("aes-256-gcm", key, iv)
  decipher.setAuthTag(authTag)

  return Buffer.concat([decipher.update(encrypted), decipher.final()]).toString("utf8")
}

/**
 * Gera um hash SHA-256 determinístico para busca de duplicatas
 * sem precisar descriptografar.
 */
export function hashIdentifier(value: string): string {
  return createHash("sha256").update(value).digest("hex")
}
