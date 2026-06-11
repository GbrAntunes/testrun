import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'

const schema = z.object({
  nome: z.string().min(1, 'Nome obrigatório'),
  descricao: z.string().optional(),
  jiraKey: z.string().optional(),
  jiraLink: z.string().url('URL inválida').optional().or(z.literal('')),
})

type FormData = z.infer<typeof schema>

interface TestCaseFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (dados: FormData) => Promise<void>
}

export function TestCaseForm({ open, onOpenChange, onSubmit }: TestCaseFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  async function submit(data: FormData) {
    await onSubmit(data)
    reset()
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo Caso de Teste</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(submit)} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ct-nome">Nome *</Label>
            <Input id="ct-nome" placeholder="Ex: Login com credenciais válidas" {...register('nome')} />
            {errors.nome && <p className="text-xs text-red-500">{errors.nome.message}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ct-jiraKey">Chave Jira</Label>
              <Input id="ct-jiraKey" placeholder="TC-001" className="font-mono" {...register('jiraKey')} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="ct-jiraLink">Link Jira</Label>
              <Input id="ct-jiraLink" placeholder="https://..." {...register('jiraLink')} />
              {errors.jiraLink && <p className="text-xs text-red-500">{errors.jiraLink.message}</p>}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ct-descricao">Descrição</Label>
            <Textarea
              id="ct-descricao"
              placeholder="Descreva o objetivo deste caso de teste..."
              rows={3}
              {...register('descricao')}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Criando...' : 'Criar caso'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
