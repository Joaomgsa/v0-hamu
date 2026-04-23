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

const movementSchema = z.object({
  date: z.string().min(1, "Data obrigatória"),
  type: z.string().min(1, "Tipo obrigatório"),
  description: z.string().min(1, "Descrição obrigatória"),
})

export type AddMovementFormData = z.infer<typeof movementSchema>

interface ActionResult {
  ok: boolean
  error?: string
}

interface Props {
  onSubmit: (data: AddMovementFormData) => Promise<ActionResult>
}

const inputClass =
  "w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"

export function AddMovementDialog({ onSubmit }: Props) {
  const [open, setOpen] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<AddMovementFormData>({ resolver: zodResolver(movementSchema) })

  async function onValid(data: AddMovementFormData) {
    const isoDate = new Date(data.date).toISOString()
    const result = await onSubmit({ ...data, date: isoDate })
    if (result.ok) {
      reset()
      setOpen(false)
    } else {
      setError("root", { message: result.error ?? "Erro ao registrar movimentação" })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Plus className="h-4 w-4 mr-1" />
          Registrar movimentação
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nova Movimentação</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onValid)} className="space-y-4">
          {errors.root && (
            <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {errors.root.message}
            </p>
          )}

          <div>
            <label className="block text-sm font-medium mb-1">Data</label>
            <input {...register("date")} type="date" className={inputClass} />
            {errors.date && <p className="mt-1 text-xs text-destructive">{errors.date.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Tipo</label>
            <input
              {...register("type")}
              placeholder="Ex: Audiência, Despacho, Sentença…"
              className={inputClass}
            />
            {errors.type && <p className="mt-1 text-xs text-destructive">{errors.type.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Descrição</label>
            <textarea
              {...register("description")}
              rows={3}
              placeholder="Descreva a movimentação…"
              className={inputClass}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-destructive">{errors.description.message}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Registrando…" : "Registrar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
