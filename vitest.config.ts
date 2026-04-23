import { defineConfig } from "vitest/config"
import tsconfigPaths from "vite-tsconfig-paths"

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: "node",
    globals: true,
    // Roda UMA VEZ: gera Prisma client, migrate + db push
    globalSetup: ["./tests/global-setup.ts"],
    // Roda em cada fork: aponta DATABASE_URL para o banco de testes
    setupFiles: ["./tests/setup.ts"],
    // Cada arquivo de teste roda em processo isolado para evitar
    // conflito de estado do PrismaClient singleton
    pool: "forks",
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["lib/**/*.ts"],
      exclude: ["lib/**/*.test.ts", "lib/**/types.ts"],
    },
  },
})
