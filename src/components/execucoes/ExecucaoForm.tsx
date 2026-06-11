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
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import type { Suite } from '@/types'

const schema = z.object({
  responsavel: z.string().min(1, 'Responsável obrigatório'),
  sprint: z.string().min(1, 'Sprint obrigatória'),
  versaoSistema: z.string().min(1, 'Versão obrigatória'),
  descricaoFuncionalidade: z.string().min(1, 'Descrição obrigatória'),
  dataInicio: z.string().min(1, 'Data obrigatória'),
})

type FormData = z.infer<typeof schema>

interface ExecucaoFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  suite: Suite
  onSubmit: (dados: FormData) => Promise<void>
}

export function ExecucaoForm({ open, onOpenChange, suite, onSubmit }: ExecucaoFormProps) {
  const today = new Date().toISOString().split('T')[0]

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { dataInicio: today },
  })

  async function submit(data: FormData) {
    await onSubmit(data)
    reset()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Nova Execução</DialogTitle>
          <DialogDescription className="truncate">Suíte: {suite.nome}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="exec-responsavel">Responsável *</Label>
              <Input id="exec-responsavel" placeholder="Nome do QA" {...register('responsavel')} />
              {errors.responsavel && <p className="text-xs text-red-500">{errors.responsavel.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="exec-sprint">Sprint *</Label>
              <Input id="exec-sprint" placeholder="Sprint 10" {...register('sprint')} />
              {errors.sprint && <p className="text-xs text-red-500">{errors.sprint.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="exec-versao">Versão do sistema *</Label>
              <Input id="exec-versao" placeholder="1.2.3" className="font-mono" {...register('versaoSistema')} />
              {errors.versaoSistema && <p className="text-xs text-red-500">{errors.versaoSistema.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="exec-data">Data de início *</Label>
              <Input id="exec-data" type="date" {...register('dataInicio')} />
              {errors.dataInicio && <p className="text-xs text-red-500">{errors.dataInicio.message}</p>}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="exec-desc">Descrição da funcionalidade *</Label>
            <Textarea
              id="exec-desc"
              placeholder="Descreva a funcionalidade que será testada nesta execução..."
              rows={3}
              {...register('descricaoFuncionalidade')}
            />
            {errors.descricaoFuncionalidade && (
              <p className="text-xs text-red-500">{errors.descricaoFuncionalidade.message}</p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Iniciando...' : 'Iniciar execução'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
