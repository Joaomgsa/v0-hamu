# Plano — Cadastro de Processos Judiciais

## Contexto

O link "Processos" na navbar já existe (`/cases`), mas a página só exibe a matriz de permissões.
O objetivo é substituí-la por um módulo real de cadastro e listagem de processos trabalhistas,
seguindo os mesmos padrões de arquitetura e visual do módulo de Monitoramento.

---

## Fase 1 — Schema do Banco de Dados

**Arquivo:** `prisma/schema.prisma`

### Modelo principal: `CourtCase`

| Campo | Tipo | Descrição |
|---|---|---|
| `id` | String (cuid) | PK |
| `accountId` | String | Empresa/conta dona do processo |
| `cnjNumber` | String | Ex: `0001234-12.2024.5.15.0001` — único por conta |
| `title` | String | Ex: "João Silva vs. Empresa LTDA" |
| `type` | `ProcessType` | Ver enum abaixo |
| `status` | `ProcessStatus` | Ver enum abaixo |
| `tribunal` | String? | Ex: TRT-15 |
| `vara` | String? | Ex: 3ª Vara do Trabalho de Campinas |
| `subject` | String? | Matéria (rescisão, horas extras, etc.) |
| `claimantName` | String? | Nome do reclamante |
| `defendantName` | String? | Nome do réu |
| `estimatedValue` | Decimal? | Valor da causa |
| `distributionDate` | DateTime? | Data de distribuição |
| `nextDeadline` | DateTime? | Próximo prazo |
| `responsibleId` | String? | user ID do advogado responsável |
| `notes` | String? | Observações internas |
| `createdBy` | String | user ID de quem cadastrou |
| `createdAt` | DateTime | auto |
| `updatedAt` | DateTime | auto |

### Modelos relacionados

**`ProcessMovement`** — movimentações/andamentos
- `id`, `processId`, `date`, `type`, `description`, `createdBy`, `createdAt`

**`ProcessDocument`** — metadado de documentos (MVP: sem upload real)
- `id`, `processId`, `name`, `url`, `uploadedBy`, `createdAt`

### Enums

```prisma
enum ProcessType {
  RECLAMACAO_TRABALHISTA
  DISSIDIO_COLETIVO
  ACAO_CIVIL_PUBLICA
  OUTRO
}

enum ProcessStatus {
  EM_ANDAMENTO
  AGUARDANDO
  SUSPENSO
  ENCERRADO
  ARQUIVADO
}
```

### Comando

```bash
npx prisma migrate dev --name add-court-cases
```

---

## Fase 2 — Camada de Serviço

**Arquivo:** `lib/services/processes/process.service.ts`

### Funções públicas

| Função | Descrição | Permissão necessária |
|---|---|---|
| `createProcess(params)` | Valida CNJ, verifica duplicata por conta, persiste | `PROCESS_CREATE` |
| `listProcesses(accountId, filters, page)` | Lista com filtros (status, type, tribunal, busca) e paginação 20/pág | `PROCESS_READ` |
| `getProcessDetail(id, accountId)` | Detalhe com movimentações e documentos | `PROCESS_READ` |
| `updateProcess(id, accountId, data)` | Atualiza campos editáveis | `PROCESS_EDIT` |
| `archiveProcess(id, accountId)` | Muda status para `ARQUIVADO` | `PROCESS_EDIT` |
| `addMovement(processId, accountId, data)` | Registra movimentação | `MOVEMENT_REGISTER` |

### Erros de domínio

```typescript
class ProcessServiceError extends Error {
  code: "INVALID_CNJ" | "DUPLICATE" | "NOT_FOUND" | "FORBIDDEN"
}
```

### Validação do número CNJ

Formato: `NNNNNNN-DD.AAAA.J.TT.OOOO`
- Regex + verificação dos dígitos verificadores (algoritmo módulo 97)

---

## Fase 3 — API Routes

**Estrutura:**

```
app/api/processes/
├── route.ts                    GET (lista paginada), POST (cria)
├── [id]/
│   ├── route.ts                GET (detalhe), PATCH (edita), DELETE (arquiva)
│   └── movements/
│       └── route.ts            GET (lista movimentações), POST (adiciona)
```

### Padrão de resposta

```json
{ "ok": true, "data": { ... } }
{ "ok": false, "error": "mensagem", "code": "DUPLICATE" }
```

### Status HTTP

| Situação | HTTP |
|---|---|
| Criado | 201 |
| Validação inválida | 422 |
| Duplicata | 409 |
| Não encontrado | 404 |
| Sem permissão | 403 |
| Não autenticado | 401 |

---

## Fase 4 — Componentes UI

**Diretório:** `components/lawtech/processes/`

| Componente | Tipo | Responsabilidade |
|---|---|---|
| `ProcessStatusBadge.tsx` | Server | Badge colorido por status |
| `ProcessTypeBadge.tsx` | Server | Badge do tipo do processo |
| `ProcessForm.tsx` | `"use client"` | Formulário de criação/edição (React Hook Form + Zod) |
| `ProcessList.tsx` | `"use client"` | Tabela com filtros (status, tipo, busca texto) + paginação |
| `ProcessRow.tsx` | `"use client"` | Linha da tabela com dropdown: editar / arquivar / detalhe |
| `MovementTimeline.tsx` | Server | Timeline de movimentações ordenada por data |
| `AddMovementDialog.tsx` | `"use client"` | Dialog para registrar nova movimentação |

### Cores dos status (seguindo padrão do `EntityStatusBadge`)

| Status | Cor |
|---|---|
| EM_ANDAMENTO | Azul (`bg-blue-600`) |
| AGUARDANDO | Amarelo (`bg-amber-500`) |
| SUSPENSO | Laranja (`bg-orange-500`) |
| ENCERRADO | Cinza (`variant="outline"`) |
| ARQUIVADO | Cinza escuro (`variant="secondary"`) |

---

## Fase 5 — Pages e Server Actions

### Pages

```
app/cases/
├── page.tsx          SUBSTITUIR — lista de processos (era matriz de permissões)
├── [id]/
│   └── page.tsx      Detalhe do processo + timeline + documentos
└── new/
    └── page.tsx      Formulário de cadastro
```

### Server Actions — `app/cases/actions.ts`

```typescript
createProcessAction(formData)
updateProcessAction(id, formData)
archiveProcessAction(id)
addMovementAction(processId, data)
```

### Layout — `app/cases/layout.tsx`

- Auth check: redireciona para `/login` se sem sessão
- Passa `user` para os componentes

### Navbar

Sem alteração — o link "Processos" já aponta para `/cases` na `baseNavLinks` do `navbar.tsx`.

---

## Fase 6 — Testes

**`tests/services/process.service.test.ts`**
- Criação com CNJ válido/inválido
- Duplicata por conta (409)
- Listagem com filtros e paginação
- Controle de acesso por `accountId` (NOT_FOUND para outra conta)
- `addMovement` registra corretamente

**`tests/api/processes/processes.test.ts`**
- GET lista: 401 sem sessão, 403 CLIENTE_EMPRESA só tem PROCESS_READ (pode listar), lista vazia
- POST cria: 422 CNJ inválido, 409 duplicata, 403 ASSISTENTE_JURIDICO, 201 sucesso
- PATCH edita: 403 ASSISTENTE_JURIDICO, 404 outra conta, 200 sucesso
- DELETE arquiva: 403 ASSISTENTE_JURIDICO, 200 sucesso
- POST movements: 403 CLIENTE_EMPRESA, 201 sucesso

**`tests/ui/ProcessStatusBadge.test.tsx`**
- Cobertura dos 5 status com cores corretas

---

## Controle de Acesso por Perfil

| Ação | GESTOR | ADVOGADO | ASSISTENTE | CLIENTE | ADMIN |
|---|:---:|:---:|:---:|:---:|:---:|
| Visualizar lista | ✅ | ✅ | ✅ | ✅ | ✅ |
| Cadastrar processo | ✅ | ✅ | ❌ | ❌ | ✅ |
| Editar processo | ✅ | ✅ | ❌ | ❌ | ✅ |
| Registrar movimentação | ✅ | ✅ | ✅ | ❌ | ✅ |
| Arquivar processo | ✅ | ✅ | ❌ | ❌ | ✅ |

> Permissões definidas em `lib/auth/permissions.ts` via `CASE_ACTIONS` e `canPerformAction()`.

---

## Ordem de Implementação

1. Schema + migration
2. Validador CNJ (`lib/validators/cnj.ts`)
3. Serviço (`lib/services/processes/process.service.ts`)
4. API routes
5. Componentes UI
6. Pages + Server Actions
7. Testes — executar com `docker-compose run --rm web sh -c "pnpm install --no-frozen-lockfile && pnpm test"`
