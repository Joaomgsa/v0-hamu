"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

// ─── Schemas Zod ─────────────────────────────────────────────────────────────

const cpfSchema = z.object({
  type: z.literal("CPF"),
  rawIdentifier: z
    .string()
    .min(11, "CPF deve ter 11 dígitos")
    .regex(/[\d]{3}\.?[\d]{3}\.?[\d]{3}-?[\d]{2}/, "Formato inválido (000.000.000-00)"),
  label: z.string().optional(),
})

const oabSchema = z.object({
  type: z.literal("OAB"),
  rawIdentifier: z
    .string()
    .min(1, "Número OAB obrigatório")
    .regex(/^\d+\/[A-Za-z]{2}$/, "Formato inválido (123456/SP)"),
  label: z.string().optional(),
})

type CpfFormData = z.infer<typeof cpfSchema>
type OabFormData = z.infer<typeof oabSchema>

export type AddEntityFormData = CpfFormData | OabFormData

interface ActionResult {
  ok: boolean
  error?: string
  code?: string
}

interface Props {
  onSubmit: (data: AddEntityFormData) => Promise<ActionResult>
  atLimit?: boolean
}

function EntityForm<T extends AddEntityFormData>({
  schema,
  defaultValues,
  onSubmit,
  onClose,
  identifierLabel,
  identifierPlaceholder,
}: {
  schema: z.ZodType<T>
  defaultValues: T
  onSubmit: Props["onSubmit"]
  onClose: () => void
  identifierLabel: string
  identifierPlaceholder: string
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<T>({ resolver: zodResolver(schema), defaultValues })

  async function onValid(data: T) {
    const result = await onSubmit(data)
    if (result.ok) {
      onClose()
    } else {
      setError("rawIdentifier" as keyof T extends string ? keyof T : never, {
        message: result.error ?? "Erro ao cadastrar",
      })
    }
  }

  return (
    <form onSubmit={handleSubmit(onValid as Parameters<typeof handleSubmit>[0])} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">{identifierLabel}</label>
        <input
          {...register("rawIdentifier" as Parameters<typeof register>[0])}
          placeholder={identifierPlaceholder}
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
        {errors.rawIdentifier && (
          <p className="mt-1 text-xs text-destructive">
            {errors.rawIdentifier.message as string}
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Descrição <span className="text-muted-foreground">(opcional)</span>
        </label>
        <input
          {...register("label" as Parameters<typeof register>[0])}
          placeholder="Ex: João Silva – ex-funcionário"
          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Cadastrando…" : "Cadastrar"}
        </Button>
      </div>
    </form>
  )
}

export function AddEntityDialog({ onSubmit, atLimit = false }: Props) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState<"CPF" | "OAB">("CPF")

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button disabled={atLimit} aria-label="Adicionar monitoramento">
          <Plus />
          Adicionar
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Novo monitoramento</DialogTitle>
        </DialogHeader>

        <Tabs value={tab} onValueChange={(v) => setTab(v as "CPF" | "OAB")}>
          <TabsList className="grid grid-cols-2">
            <TabsTrigger value="CPF">CPF</TabsTrigger>
            <TabsTrigger value="OAB">OAB</TabsTrigger>
          </TabsList>

          <TabsContent value="CPF" className="mt-4">
            <EntityForm
              schema={cpfSchema}
              defaultValues={{ type: "CPF", rawIdentifier: "", label: "" }}
              onSubmit={onSubmit}
              onClose={() => setOpen(false)}
              identifierLabel="CPF"
              identifierPlaceholder="000.000.000-00"
            />
          </TabsContent>

          <TabsContent value="OAB" className="mt-4">
            <EntityForm
              schema={oabSchema}
              defaultValues={{ type: "OAB", rawIdentifier: "", label: "" }}
              onSubmit={onSubmit}
              onClose={() => setOpen(false)}
              identifierLabel="Número OAB"
              identifierPlaceholder="123456/SP"
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
