import { describe, it, expect, beforeEach, afterAll } from "vitest"
import { db } from "@/lib/db"
import {
  createProcess,
  listProcesses,
  getProcessDetail,
  updateProcess,
  archiveProcess,
  addMovement,
  ProcessServiceError,
} from "@/lib/services/processes/process.service"


const VALID_CNJ_1 = "0001234-56.2024.5.15.0001"
const VALID_CNJ_2 = "0001235-41.2024.5.15.0001"
const INVALID_CNJ = "0001234-99.2024.5.15.0001"

const ACCOUNT_A = "test-proc-svc-account-a"
const ACCOUNT_B = "test-proc-svc-account-b"
const USER_ID = "user-proc-svc-test"

async function cleanAccounts() {
  const cases = await db.courtCase.findMany({
    where: { accountId: { in: [ACCOUNT_A, ACCOUNT_B] } },
    select: { id: true },
  })
  const ids = cases.map((c: { id: string }) => c.id)
  if (ids.length > 0) {
    await db.processMovement.deleteMany({ where: { processId: { in: ids } } })
    await db.processDocument.deleteMany({ where: { processId: { in: ids } } })
  }
  await db.courtCase.deleteMany({ where: { accountId: { in: [ACCOUNT_A, ACCOUNT_B] } } })
}

beforeEach(async () => {
  await cleanAccounts()
})

afterAll(async () => {
  await cleanAccounts()
  await db.$disconnect()
})

// ─── createProcess ────────────────────────────────────────────────────────────

describe("createProcess", () => {
  it("cria processo com CNJ válido", async () => {
    const p = await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_1,
      title: "Teste vs Empresa",
      type: "RECLAMACAO_TRABALHISTA",
      createdBy: USER_ID,
    })

    expect(p.id).toBeDefined()
    expect(p.cnjNumber).toBe(VALID_CNJ_1)
    expect(p.status).toBe("EM_ANDAMENTO")
    expect(p.accountId).toBe(ACCOUNT_A)
  })

  it("lança INVALID_CNJ para número inválido", async () => {
    await expect(
      createProcess({
        accountId: ACCOUNT_A,
        cnjNumber: INVALID_CNJ,
        title: "Teste",
        type: "OUTRO",
        createdBy: USER_ID,
      }),
    ).rejects.toMatchObject({ code: "INVALID_CNJ" })
  })

  it("lança DUPLICATE ao tentar criar CNJ já existente na conta", async () => {
    await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_1,
      title: "Primeiro",
      type: "OUTRO",
      createdBy: USER_ID,
    })

    await expect(
      createProcess({
        accountId: ACCOUNT_A,
        cnjNumber: VALID_CNJ_1,
        title: "Duplicado",
        type: "OUTRO",
        createdBy: USER_ID,
      }),
    ).rejects.toMatchObject({ code: "DUPLICATE" })
  })

  it("permite o mesmo CNJ em contas diferentes", async () => {
    const a = await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_1,
      title: "Conta A",
      type: "OUTRO",
      createdBy: USER_ID,
    })
    const b = await createProcess({
      accountId: ACCOUNT_B,
      cnjNumber: VALID_CNJ_1,
      title: "Conta B",
      type: "OUTRO",
      createdBy: USER_ID,
    })

    expect(a.id).not.toBe(b.id)
  })
})

// ─── listProcesses ────────────────────────────────────────────────────────────

describe("listProcesses", () => {
  it("retorna lista paginada com total correto", async () => {
    await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_1,
      title: "P1",
      type: "RECLAMACAO_TRABALHISTA",
      createdBy: USER_ID,
    })
    await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_2,
      title: "P2",
      type: "OUTRO",
      createdBy: USER_ID,
    })

    const result = await listProcesses(ACCOUNT_A)
    expect(result.total).toBe(2)
    expect(result.data.length).toBe(2)
    expect(result.page).toBe(1)
  })

  it("filtra por status", async () => {
    await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_1,
      title: "Ativo",
      type: "OUTRO",
      status: "EM_ANDAMENTO",
      createdBy: USER_ID,
    })
    await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_2,
      title: "Suspenso",
      type: "OUTRO",
      status: "SUSPENSO",
      createdBy: USER_ID,
    })

    const result = await listProcesses(ACCOUNT_A, { status: "SUSPENSO" })
    expect(result.total).toBe(1)
    expect(result.data[0].status).toBe("SUSPENSO")
  })

  it("isola por accountId — outra conta retorna NOT_FOUND no detalhe", async () => {
    const p = await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_1,
      title: "Conta A",
      type: "OUTRO",
      createdBy: USER_ID,
    })

    await expect(getProcessDetail(p.id, ACCOUNT_B)).rejects.toMatchObject({ code: "NOT_FOUND" })
  })
})

// ─── addMovement ──────────────────────────────────────────────────────────────

describe("addMovement", () => {
  it("registra movimentação corretamente", async () => {
    const p = await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_1,
      title: "Com movimentação",
      type: "OUTRO",
      createdBy: USER_ID,
    })

    const m = await addMovement(p.id, ACCOUNT_A, {
      date: new Date("2024-03-01"),
      type: "Audiência",
      description: "Audiência de conciliação realizada",
      createdBy: USER_ID,
    })

    expect(m.id).toBeDefined()
    expect(m.processId).toBe(p.id)
    expect(m.type).toBe("Audiência")

    const detail = await getProcessDetail(p.id, ACCOUNT_A)
    expect(detail.movements.length).toBe(1)
  })

  it("lança NOT_FOUND ao adicionar movimentação em processo de outra conta", async () => {
    const p = await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_1,
      title: "Proc A",
      type: "OUTRO",
      createdBy: USER_ID,
    })

    await expect(
      addMovement(p.id, ACCOUNT_B, {
        date: new Date(),
        type: "Tipo",
        description: "Desc",
        createdBy: USER_ID,
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" })
  })
})

// ─── archiveProcess ───────────────────────────────────────────────────────────

describe("archiveProcess", () => {
  it("muda status para ARQUIVADO", async () => {
    const p = await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_1,
      title: "Para arquivar",
      type: "OUTRO",
      createdBy: USER_ID,
    })

    const archived = await archiveProcess(p.id, ACCOUNT_A)
    expect(archived.status).toBe("ARQUIVADO")
  })
})

// ─── updateProcess ────────────────────────────────────────────────────────────

describe("updateProcess", () => {
  it("atualiza campos editáveis", async () => {
    const p = await createProcess({
      accountId: ACCOUNT_A,
      cnjNumber: VALID_CNJ_1,
      title: "Original",
      type: "OUTRO",
      createdBy: USER_ID,
    })

    const updated = await updateProcess(p.id, ACCOUNT_A, {
      title: "Atualizado",
      tribunal: "TRT-15",
    })

    expect(updated.title).toBe("Atualizado")
    expect(updated.tribunal).toBe("TRT-15")
  })
})
