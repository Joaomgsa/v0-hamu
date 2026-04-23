const CNJ_REGEX = /^(\d{7})-(\d{2})\.(\d{4})\.(\d{1})\.(\d{2})\.(\d{4})$/

function mod97(numStr: string): number {
  let remainder = 0
  for (const ch of numStr) {
    remainder = (remainder * 10 + parseInt(ch)) % 97
  }
  return remainder
}

export function isValidCNJ(value: string): boolean {
  const match = value.trim().match(CNJ_REGEX)
  if (!match) return false

  const [, n, dd, year, j, tt, oooo] = match
  const withoutDD = n + "00" + year + j + tt + oooo
  const expected = 98 - mod97(withoutDD)
  return parseInt(dd) === expected
}

export function formatCNJ(digits: string): string {
  const d = digits.replace(/\D/g, "").padStart(20, "0").slice(0, 20)
  return `${d.slice(0, 7)}-${d.slice(7, 9)}.${d.slice(9, 13)}.${d.slice(13, 14)}.${d.slice(14, 16)}.${d.slice(16, 20)}`
}
