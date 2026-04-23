"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Button } from "@/components/ui/button"

const processSchema = z.object({
  cnjNumber: z
    .string()
    .min(1, "Número CNJ obrigatório")
    .regex(/^\d{7}-\d{2}\.\d{4}\.\d{1}\.\d{2}\.\d{4}$/, "Formato: 0000000-00.0000.0.00.0000"),
  title: z.string().min(1, "Título obrigatório"),
  type: z.enum(["RECLAMACAO_TRABALHISTA", "DISSIDIO_COLETIVO", "ACAO_CIVIL_PUBLICA", "OUTRO"]),
  status: z
    .enum(["EM_ANDAMENTO", "AGUARDANDO", "SUSPENSO", "ENCERRADO", "ARQUIVADO"])
    .optional(),
  tribunal: z.string().optional(),
  vara: z.string().optional(),
  subject: z.string().optional(),
  claimantName: z.string().optional(),
  defendantName: z.string().optional(),
  estimatedValue: z.coerce.number().positive().optional().or(z.literal("")),
  distributionDate: z.string().optional(),
  nextDeadline: z.string().optional(),
  notes: z.string().optional(),
})

export type ProcessFormData = z.infer<typeof processSchema>

interface ActionResult {
  ok: boolean
  error?: string
  code?: string
}

interface Props {
  defaultValues?: Partial<ProcessFormData>
  onSubmit: (data: ProcessFormData) => Promise<ActionResult>
  onCancel?: () => void
  submitLabel?: string
}

const TYPE_OPTIONS = [
  { value: "RECLAMACAO_TRABALHISTA", label: "Reclamação Trabalhista" },
  { value: "DISSIDIO_COLETIVO", label: "Dissídio Coletivo" },
  { value: "ACAO_CIVIL_PUBLICA", label: "Ação Civil Pública" },
  { value: "OUTRO", label: "Outro" },
]

const STATUS_OPTIONS = [
  { value: "EM_ANDAMENTO", label: "Em Andamento" },
  { value: "AGUARDANDO", label: "Aguardando" },
  { value: "SUSPENSO", label: "Suspenso" },
  { value: "ENCERRADO", label: "Encerrado" },
  { value: "ARQUIVADO", label: "Arquivado" },
]

function Field({
  label,
  error,
  children,
  optional,
}: {
  label: string
  error?: string
  children: React.ReactNode
  optional?: boolean
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">
        {label}
        {optional && <span className="text-muted-foreground"> (opcional)</span>}
      </label>
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  )
}

const inputClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

export function ProcessForm({ defaultValues, onSubmit, onCancel, submitLabel = "Salvar" }: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<ProcessFormData>({
    resolver: zodResolver(processSchema),
    defaultValues: { type: "RECLAMACAO_TRABALHISTA", status: "EM_ANDAMENTO", ...defaultValues },
  })

  async function onValid(data: ProcessFormData) {
    const result = await onSubmit(data)
    if (!result.ok) {
      const field = result.code === "INVALID_CNJ" ? "cnjNumber" : "root"
      setError(field as keyof ProcessFormData, { message: result.error ?? "Erro ao salvar" })
    }
  }

  return (
    <form onSubmit={handleSubmit(onValid)} className="space-y-4">
      {errors.root && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {errors.root.message}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Número CNJ" error={errors.cnjNumber?.message}>
          <input
            {...register("cnjNumber")}
            placeholder="0000000-00.0000.0.00.0000"
            className={inputClass}
          />
        </Field>

        <Field label="Tipo" error={errors.type?.message}>
          <select {...register("type")} className={inputClass}>
            {TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <Field label="Título" error={errors.title?.message}>
        <input
          {...register("title")}
          placeholder="Ex: João Silva vs. Empresa LTDA"
          className={inputClass}
        />
      </Field>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Status" error={errors.status?.message} optional>
          <select {...register("status")} className={inputClass}>
            {STATUS_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Tribunal" error={errors.tribunal?.message} optional>
          <input {...register("tribunal")} placeholder="Ex: TRT-15" className={inputClass} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Vara" error={errors.vara?.message} optional>
          <input
            {...register("vara")}
            placeholder="Ex: 3ª Vara do Trabalho de Campinas"
            className={inputClass}
          />
        </Field>

        <Field label="Matéria" error={errors.subject?.message} optional>
          <input
            {...register("subject")}
            placeholder="Ex: Rescisão indireta"
            className={inputClass}
          />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field label="Reclamante" error={errors.claimantName?.message} optional>
          <input {...register("claimantName")} placeholder="Nome do reclamante" className={inputClass} />
        </Field>

        <Field label="Reclamado" error={errors.defendantName?.message} optional>
          <input {...register("defendantName")} placeholder="Nome do réu" className={inputClass} />
        </Field>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Field label="Valor da causa (R$)" error={errors.estimatedValue?.message} optional>
          <input
            {...register("estimatedValue")}
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            className={inputClass}
          />
        </Field>

        <Field label="Data de distribuição" error={errors.distributionDate?.message} optional>
          <input {...register("distributionDate")} type="date" className={inputClass} />
        </Field>

        <Field label="Próximo prazo" error={errors.nextDeadline?.message} optional>
          <input {...register("nextDeadline")} type="date" className={inputClass} />
        </Field>
      </div>

      <Field label="Observações" error={errors.notes?.message} optional>
        <textarea
          {...register("notes")}
          rows={3}
          placeholder="Observações internas..."
          className={inputClass}
        />
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
        )}
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Salvando…" : submitLabel}
        </Button>
      </div>
    </form>
  )
}
