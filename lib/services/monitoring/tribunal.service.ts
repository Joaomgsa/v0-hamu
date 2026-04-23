/**
 * Serviço de consulta a tribunais — stub MVP.
 * Retorna dados simulados; substituir por scraping real (PJe, e-SAJ) na V2.
 */

export interface TribunalMovement {
  date: Date
  type: string
  content: string
}

export interface TribunalResult {
  cnjNumber: string
  tribunal: string
  vara: string
  distributionDate: Date
  movements: TribunalMovement[]
}

const MOCK_PROCESSES: TribunalResult[] = [
  {
    cnjNumber: "0001234-12.2024.5.15.0001",
    tribunal: "TRT-15",
    vara: "1ª Vara do Trabalho de Campinas",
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
        content: "Designada audiência de conciliação para 10/03/2024.",
      },
    ],
  },
  {
    cnjNumber: "0005678-99.2023.8.26.0100",
    tribunal: "TJSP",
    vara: "5ª Vara Cível de São Paulo",
    distributionDate: new Date("2023-11-01"),
    movements: [
      {
        date: new Date("2023-11-15"),
        type: "Petição Inicial",
        content: "Petição inicial protocolada.",
      },
    ],
  },
]

/**
 * Consulta processos vinculados a um CPF.
 * MVP: retorna dados simulados.
 */
export async function queryByCPF(_cpf: string): Promise<TribunalResult[]> {
  return structuredClone(MOCK_PROCESSES)
}

/**
 * Consulta processos vinculados a uma OAB.
 * MVP: retorna dados simulados.
 */
export async function queryByOAB(_oab: string): Promise<TribunalResult[]> {
  return structuredClone(MOCK_PROCESSES)
}
