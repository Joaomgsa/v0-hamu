import { describe, it, expect, beforeEach, afterAll, beforeAll } from "vitest"
import { db } from "@/lib/db"
import {
  detectNewProcesses,
  detectNewMovements,
  markAlertAsRead,
  getPendingAlerts,
  notifyAlert,
} from "@/lib/services/monitoring/alert.service"
import type { TribunalResult } from "@/lib/services/monitoring/tribunal.service"

const VALID_KEY = "0000000000000000000000000000000000000000000000000000000000000000"

const ACCOUNT_ID = "test-alert-svc-account"
let entityId: string

const MOCK_RESULTS: TribunalResult[] = [
  {
    cnjNumber: "0001234-12.2024.5.15.0001",
    tribunal: "TRT-15",
    vara: "1ª Vara do Trabalho",
    distributionDate: new Date("2024-01-15"),
    movements: [
      {
        date: new Date("2024-01-20"),
        type: "Despacho",
        content: "Cite-se o réu.",
      },
      {
        date: new Date("2024-02-10"),
        type: "Audiência",
        content: "Designada audiência de conciliação.",
      },
    ],
  },
  {
    cnjNumber: "0005678-99.2023.8.26.0100",
    tribunal: "TJSP",
    vara: "5ª Vara Cível",
    distributionDate: new Date("2023-11-01"),
    movements: [
      {
        date: new Date("2023-11-15"),
        type: "Petição",
        content: "Petição inicial protocolada.",
      },
    ],
  },
]

beforeAll(() => {
  process.env.ENCRYPTION_KEY = VALID_KEY
})

async function cleanEntity() {
  if (!entityId) return
  await db.monitoringAlert.deleteMany({ where: { entityId } })
  await db.knownMovement.deleteMany({ where: { process: { entityId } } })
  await db.knownProcess.deleteMany({ where: { entityId } })
  await db.monitoringJob.deleteMany({ where: { entityId } })
  await db.queryHistory.deleteMany({ where: { entityId } })
}

beforeEach(async () => {
  await cleanEntity()

  if (entityId) {
    await db.monitoredEntity.delete({ where: { id: entityId } }).catch(() => null)
  }

  const entity = await db.monitoredEntity.create({
    data: {
      accountId: ACCOUNT_ID,
      type: "CPF",
      identifier: "fake-encrypted-value",
      identifierHash: `hash-alert-test-${Date.now()}`,
      createdBy: "user-alert-test",
    },
  })
  entityId = entity.id
})

afterAll(async () => {
  await cleanEntity()
  if (entityId) {
    await db.monitoredEntity.delete({ where: { id: entityId } }).catch(() => null)
  }
  await db.$disconnect()
})

// ─── detectNewProcesses ───────────────────────────────────────────────────────

describe("detectNewProcesses", () => {
  it("gera alerta NEW_PROCESS para cada processo inédito", async () => {
    const alerts = await detectNewProcesses(entityId, MOCK_RESULTS)

    expect(alerts).toHaveLength(2)
    expect(alerts[0].type).toBe("NEW_PROCESS")
    expect(alerts[0].cnjNumber).toBe(MOCK_RESULTS[0].cnjNumber)
    expect(alerts[1].cnjNumber).toBe(MOCK_RESULTS[1].cnjNumber)
  })

  it("registra processos em KnownProcess", async () => {
    await detectNewProcesses(entityId, MOCK_RESULTS)

    const known = await db.knownProcess.findMany({ where: { entityId } })
    expect(known).toHaveLength(2)
  })

  it("não gera alerta duplicado para processo já conhecido", async () => {
    // Primeira execução: 2 alertas
    await detectNewProcesses(entityId, MOCK_RESULTS)

    // Segunda execução: 0 alertas novos
    const secondAlerts = await detectNewProcesses(entityId, MOCK_RESULTS)
    expect(secondAlerts).toHaveLength(0)

    const totalAlerts = await db.monitoringAlert.count({ where: { entityId, type: "NEW_PROCESS" } })
    expect(totalAlerts).toBe(2)
  })

  it("gera alerta apenas para processo novo num conjunto parcialmente conhecido", async () => {
    // Somente o primeiro processo já é conhecido
    await detectNewProcesses(entityId, [MOCK_RESULTS[0]])

    // Agora vem os dois: só o segundo é novo
    const alerts = await detectNewProcesses(entityId, MOCK_RESULTS)
    expect(alerts).toHaveLength(1)
    expect(alerts[0].cnjNumber).toBe(MOCK_RESULTS[1].cnjNumber)
  })

  it("retorna lista vazia quando não há resultados", async () => {
    const alerts = await detectNewProcesses(entityId, [])
    expect(alerts).toHaveLength(0)
  })
})

// ─── detectNewMovements ───────────────────────────────────────────────────────

describe("detectNewMovements", () => {
  beforeEach(async () => {
    // Popula KnownProcess para que detectNewMovements tenha baseline
    await detectNewProcesses(entityId, MOCK_RESULTS)
    // Limpa alertas gerados pelo detectNewProcesses
    await db.monitoringAlert.deleteMany({ where: { entityId } })
  })

  it("gera alerta NEW_MOVEMENT para cada movimentação inédita", async () => {
    const alerts = await detectNewMovements(entityId, MOCK_RESULTS)

    // 2 movimentações no primeiro processo + 1 no segundo = 3
    expect(alerts).toHaveLength(3)
    expect(alerts.every((a) => a.type === "NEW_MOVEMENT")).toBe(true)
  })

  it("registra movimentações em KnownMovement", async () => {
    await detectNewMovements(entityId, MOCK_RESULTS)

    const known = await db.knownMovement.findMany({
      where: { process: { entityId } },
    })
    expect(known).toHaveLength(3)
  })

  it("não gera alerta duplicado para movimentação já conhecida", async () => {
    await detectNewMovements(entityId, MOCK_RESULTS)

    const secondAlerts = await detectNewMovements(entityId, MOCK_RESULTS)
    expect(secondAlerts).toHaveLength(0)
  })

  it("detecta nova movimentação adicionada ao processo existente", async () => {
    await detectNewMovements(entityId, MOCK_RESULTS)
    await db.monitoringAlert.deleteMany({ where: { entityId } })

    const withNewMovement: TribunalResult[] = [
      {
        ...MOCK_RESULTS[0],
        movements: [
          ...MOCK_RESULTS[0].movements,
          { date: new Date("2024-03-01"), type: "Sentença", content: "Julgado procedente." },
        ],
      },
      MOCK_RESULTS[1],
    ]

    const alerts = await detectNewMovements(entityId, withNewMovement)
    expect(alerts).toHaveLength(1)
    expect(alerts[0].movementType).toBe("Sentença")
  })

  it("não gera alerta para processo desconhecido (sem baseline)", async () => {
    const unknownProcess: TribunalResult[] = [
      {
        cnjNumber: "9999999-00.2024.1.00.0000",
        tribunal: "STJ",
        vara: "1ª Turma",
        distributionDate: new Date("2024-01-01"),
        movements: [{ date: new Date("2024-01-02"), type: "Despacho", content: "Aguarde." }],
      },
    ]

    // Processo não está em KnownProcess, então não deve gerar alerta de movimentação
    const alerts = await detectNewMovements(entityId, unknownProcess)
    expect(alerts).toHaveLength(0)
  })
})

// ─── markAlertAsRead / getPendingAlerts ───────────────────────────────────────

describe("markAlertAsRead", () => {
  it("seta readAt no alerta", async () => {
    const [alert] = await detectNewProcesses(entityId, [MOCK_RESULTS[0]])

    const updated = await markAlertAsRead(alert.id, "user-123")
    expect(updated.readAt).toBeInstanceOf(Date)
  })

  it("alerta marcado como lido não aparece em getPendingAlerts", async () => {
    const [alert] = await detectNewProcesses(entityId, [MOCK_RESULTS[0]])
    await markAlertAsRead(alert.id, "user-123")

    const pending = await getPendingAlerts(ACCOUNT_ID)
    const ids = pending.map((a) => a.id)
    expect(ids).not.toContain(alert.id)
  })
})

describe("getPendingAlerts", () => {
  it("retorna alertas não lidos da conta", async () => {
    await detectNewProcesses(entityId, MOCK_RESULTS)

    const pending = await getPendingAlerts(ACCOUNT_ID)
    expect(pending.length).toBeGreaterThanOrEqual(2)
    expect(pending.every((a) => a.readAt === null)).toBe(true)
  })

  it("não retorna alertas de outras contas", async () => {
    await detectNewProcesses(entityId, MOCK_RESULTS)

    const pending = await getPendingAlerts("outra-conta-inexistente")
    expect(pending).toHaveLength(0)
  })
})

// ─── notifyAlert ─────────────────────────────────────────────────────────────

describe("notifyAlert", () => {
  it("não lança erro quando SMTP não está disponível", async () => {
    const [alert] = await detectNewProcesses(entityId, [MOCK_RESULTS[0]])

    // notifyAlert captura erros de e-mail internamente
    await expect(notifyAlert(alert.id)).resolves.not.toThrow()
  })
})
