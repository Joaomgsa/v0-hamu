/**
 * Valida, formata e mascara número de inscrição OAB.
 */

const UFS = new Set([
  "AC", "AL", "AM", "AP", "BA", "CE", "DF", "ES", "GO",
  "MA", "MG", "MS", "MT", "PA", "PB", "PE", "PI", "PR",
  "RJ", "RN", "RO", "RR", "RS", "SC", "SE", "SP", "TO",
])

const OAB_REGEX = /^(\d+)\/([A-Za-z]{2})$/

/**
 * Valida uma inscrição OAB no formato `123456/SP` (case-insensitive).
 */
export function isValidOAB(value: string): boolean {
  const match = value.trim().match(OAB_REGEX)
  if (!match) return false

  const uf = match[2].toUpperCase()
  return UFS.has(uf)
}

/**
 * Normaliza OAB para o padrão `123456/SP`.
 */
export function formatOAB(value: string): string {
  const match = value.trim().match(OAB_REGEX)
  if (!match) return value.trim()

  return `${match[1]}/${match[2].toUpperCase()}`
}

/**
 * Mascara OAB para exibição: `***456/SP`
 */
export function maskOAB(value: string): string {
  const formatted = formatOAB(value)
  const slashIdx = formatted.lastIndexOf("/")
  if (slashIdx === -1) return formatted

  const number = formatted.slice(0, slashIdx)
  const uf = formatted.slice(slashIdx + 1)

  const visible = number.length > 3 ? number.slice(-3) : number
  const stars = "*".repeat(Math.max(0, number.length - visible.length))

  return `${stars}${visible}/${uf}`
}
