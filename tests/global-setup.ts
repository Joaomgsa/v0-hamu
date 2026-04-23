/**
 * Executa UMA VEZ antes de todos os arquivos de teste.
 * Elimina o lock contention no SQLite que ocorre quando cada fork
 * tenta rodar migrate deploy simultaneamente.
 */
import { execSync } from "child_process"
import path from "path"
import { fileURLToPath } from "url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const TEST_DB_PATH = path.resolve(__dirname, "../prisma/test.db")

export async function setup() {
  // Seta a URL para que workers forked herdem o valor
  process.env.DATABASE_URL = `file:${TEST_DB_PATH}`

  const env = { ...process.env, DATABASE_URL: `file:${TEST_DB_PATH}` }
  const opts = { stdio: "inherit" as const, env }

  // Gera o Prisma Client a partir do schema atual
  execSync("npx prisma generate --schema=./prisma/schema.prisma", opts)

  // Aplica migrations (cria o test.db se não existir)
  execSync("npx prisma migrate deploy --schema=./prisma/schema.prisma", opts)

  // Sincroniza campos do schema que ainda não têm migration file
  execSync(
    "npx prisma db push --accept-data-loss --skip-generate --schema=./prisma/schema.prisma",
    opts,
  )
}
