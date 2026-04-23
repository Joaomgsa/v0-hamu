import nodemailer from "nodemailer"
import type { SendEmailOptions, EmailResult } from "./types"

/**
 * Cria o transporte SMTP a partir de variáveis de ambiente.
 *
 * Variáveis esperadas:
 *   SMTP_HOST     — ex: smtp.mailersend.net  (padrão: localhost)
 *   SMTP_PORT     — ex: 587                  (padrão: 1025)
 *   SMTP_SECURE   — "true" para porta 465    (padrão: false)
 *   SMTP_USER     — usuário SMTP             (opcional em dev com Mailpit)
 *   SMTP_PASS     — senha SMTP               (opcional em dev com Mailpit)
 *   EMAIL_FROM    — remetente padrão         (padrão: noreply@hamutech.com.br)
 */
function createTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST ?? "localhost",
    port: Number(process.env.SMTP_PORT ?? 1025),
    secure: process.env.SMTP_SECURE === "true",
    ...(process.env.SMTP_USER
      ? { auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } }
      : {}),
  })
}

const FROM_ADDRESS = process.env.EMAIL_FROM ?? "noreply@hamutech.com.br"

/**
 * Envia um e-mail transacional.
 * Lança erro se a mensagem for rejeitada por todos os destinatários.
 */
export async function sendEmail(options: SendEmailOptions): Promise<EmailResult> {
  const transport = createTransport()

  const info = await transport.sendMail({
    from: FROM_ADDRESS,
    to: Array.isArray(options.to)
      ? options.to.map((r) => (r.name ? `${r.name} <${r.address}>` : r.address)).join(", ")
      : options.to.name
        ? `${options.to.name} <${options.to.address}>`
        : options.to.address,
    subject: options.subject,
    text: options.text,
    html: options.html,
  })

  return {
    messageId: info.messageId,
    accepted: info.accepted as string[],
    rejected: info.rejected as string[],
  }
}

/**
 * Verifica se o servidor SMTP está acessível.
 * Útil para health-checks e testes de integração.
 */
export async function verifyEmailConnection(): Promise<boolean> {
  const transport = createTransport()
  try {
    await transport.verify()
    return true
  } catch {
    return false
  }
}
