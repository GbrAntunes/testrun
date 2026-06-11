import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Controller } from 'react-hook-form'
import type { BugTipo } from '@/types'

const schema = z.object({
  titulo: z.string().min(1, 'Título obrigatório'),
  link: z.string().url('URL inválida'),
  tipo: z.enum(['bug', 'melhoria'] as const),
})

type FormData = z.infer<typeof schema>

interface BugFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  casoNome: string
  onSubmit: (dados: { titulo: string; link: string; tipo: BugTipo }) => Promise<void>
}

export function BugForm({ open, onOpenChange, casoNome, onSubmit }: BugFormProps) {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { tipo: 'bug' },
  })

  async function submit(data: FormData) {
    await onSubmit(data)
    reset()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Novo bug / melhoria</DialogTitle>
          <DialogDescription className="truncate">Caso: {casoNome}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Tipo</Label>
            <Controller
              name="tipo"
              control={control}
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bug">Bug</SelectItem>
                    <SelectItem value="melhoria">Melhoria</SelectItem>
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bug-titulo">Título *</Label>
            <Input id="bug-titulo" placeholder="Ex: Botão de login não responde" {...register('titulo')} />
            {errors.titulo && <p className="text-xs text-red-500">{errors.titulo.message}</p>}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="bug-link">Link do ticket Jira *</Label>
            <Input id="bug-link" placeholder="https://..." {...register('link')} />
            {errors.link && <p className="text-xs text-red-500">{errors.link.message}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Salvando...' : 'Adicionar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
