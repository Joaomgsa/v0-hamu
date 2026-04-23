import path from "path"

// Aponta cada worker para o banco de testes.
// O DB já foi criado/migrado pelo global-setup.ts antes de qualquer fork.
const TEST_DB_PATH = path.resolve(__dirname, "../prisma/test.db")
process.env.DATABASE_URL = `file:${TEST_DB_PATH}`
