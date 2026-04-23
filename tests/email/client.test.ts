import { describe, it, expect, vi, beforeEach } from "vitest"

// Mock do nodemailer antes de importar o cliente
vi.mock("nodemailer", () => {
  const mockSendMail = vi.fn().mockResolvedValue({
    messageId: "<test-message-id@localhost>",
    accepted: ["dest@example.com"],
    rejected: [],
  })

  const mockVerify = vi.fn().mockResolvedValue(true)

  return {
    default: {
      createTransport: vi.fn(() => ({
        sendMail: mockSendMail,
        verify: mockVerify,
      })),
    },
    __mockSendMail: mockSendMail,
    __mockVerify: mockVerify,
  }
})

import nodemailer from "nodemailer"
import { sendEmail, verifyEmailConnection } from "@/lib/email/client"

beforeEach(() => {
  vi.clearAllMocks()
})

describe("sendEmail", () => {
  it("envia e-mail com destinatário simples e retorna messageId", async () => {
    // Re-setup mock após clearAllMocks
    const mockSendMail = vi.fn().mockResolvedValue({
      messageId: "<abc123@localhost>",
      accepted: ["dest@test.com"],
      rejected: [],
    })
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail: mockSendMail,
      verify: vi.fn(),
    } as unknown as ReturnType<typeof nodemailer.createTransport>)

    const result = await sendEmail({
      to: { address: "dest@test.com" },
      subject: "Novo processo identificado",
      text: "Um novo processo foi detectado para o CPF monitorado.",
    })

    expect(result.messageId).toBe("<abc123@localhost>")
    expect(result.accepted).toContain("dest@test.com")
    expect(result.rejected).toHaveLength(0)
    expect(mockSendMail).toHaveBeenCalledOnce()
  })

  it("formata destinatário com nome", async () => {
    const mockSendMail = vi.fn().mockResolvedValue({
      messageId: "<xyz@localhost>",
      accepted: ["gestor@empresa.com"],
      rejected: [],
    })
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail: mockSendMail,
      verify: vi.fn(),
    } as unknown as ReturnType<typeof nodemailer.createTransport>)

    await sendEmail({
      to: { name: "Gestor Jurídico", address: "gestor@empresa.com" },
      subject: "Alerta de movimentação",
      text: "Nova movimentação detectada.",
    })

    const callArgs = mockSendMail.mock.calls[0][0]
    expect(callArgs.to).toBe("Gestor Jurídico <gestor@empresa.com>")
  })

  it("formata múltiplos destinatários", async () => {
    const mockSendMail = vi.fn().mockResolvedValue({
      messageId: "<multi@localhost>",
      accepted: ["a@test.com", "b@test.com"],
      rejected: [],
    })
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail: mockSendMail,
      verify: vi.fn(),
    } as unknown as ReturnType<typeof nodemailer.createTransport>)

    await sendEmail({
      to: [
        { name: "Alice", address: "a@test.com" },
        { address: "b@test.com" },
      ],
      subject: "Alerta",
      text: "Texto",
    })

    const callArgs = mockSendMail.mock.calls[0][0]
    expect(callArgs.to).toBe("Alice <a@test.com>, b@test.com")
  })

  it("propaga erro do transporte", async () => {
    const mockSendMail = vi.fn().mockRejectedValue(new Error("Connection refused"))
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail: mockSendMail,
      verify: vi.fn(),
    } as unknown as ReturnType<typeof nodemailer.createTransport>)

    await expect(
      sendEmail({
        to: { address: "x@test.com" },
        subject: "Falha",
        text: "Texto",
      }),
    ).rejects.toThrow("Connection refused")
  })
})

describe("verifyEmailConnection", () => {
  it("retorna true quando servidor SMTP responde", async () => {
    const mockVerify = vi.fn().mockResolvedValue(true)
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail: vi.fn(),
      verify: mockVerify,
    } as unknown as ReturnType<typeof nodemailer.createTransport>)

    const result = await verifyEmailConnection()
    expect(result).toBe(true)
  })

  it("retorna false quando servidor SMTP está inacessível", async () => {
    const mockVerify = vi.fn().mockRejectedValue(new Error("ECONNREFUSED"))
    vi.mocked(nodemailer.createTransport).mockReturnValue({
      sendMail: vi.fn(),
      verify: mockVerify,
    } as unknown as ReturnType<typeof nodemailer.createTransport>)

    const result = await verifyEmailConnection()
    expect(result).toBe(false)
  })
})
