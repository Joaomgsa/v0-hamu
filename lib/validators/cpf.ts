/**
 * Valida, formata e mascara CPF (LGPD-compliant).
 */

function strip(value: string): string {
  return value.replace(/\D/g, "")
}

/**
 * Valida um CPF pelo algoritmo oficial dos dígitos verificadores.
 * Aceita CPFs com ou sem máscara.
 */
export function isValidCPF(value: string): boolean {
  const cpf = strip(value)

  if (cpf.length !== 11) return false

  // Rejeita sequências de dígitos iguais (ex: 111.111.111-11)
  if (/^(\d)\1{10}$/.test(cpf)) return false

  // Calcula 1º dígito verificador
  let sum = 0
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cpf[i]) * (10 - i)
  }
  let remainder = (sum * 10) % 11
  if (remainder === 10 || remainder === 11) remainder = 0
  if (remainder !== parseInt(cpf[9])) return false

  // Calcula 2º dígito verificador
  sum = 0
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cpf[i]) * (11 - i)
  }
  remainder = (sum * 10) % 11
  if (remainder === 10 || remainder === 11) remainder = 0
  if (remainder !== parseInt(cpf[10])) return false

  return true
}

/**
 * Formata CPF para o padrão `000.000.000-00`.
 * Não valida o CPF; use `isValidCPF` antes se necessário.
 */
export function formatCPF(value: string): string {
  const cpf = strip(value).padStart(11, "0").slice(0, 11)
  return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9)}`
}

/**
 * Mascara CPF para exibição LGPD: `***.456.789-**`
 */
export function maskCPF(value: string): string {
  const cpf = strip(value).padStart(11, "0").slice(0, 11)
  return `***.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-**`
}
