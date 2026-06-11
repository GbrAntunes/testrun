import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import { DownloadSimple, FloppyDisk, Info } from '@phosphor-icons/react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useConfiguracoes } from '@/hooks/useConfiguracoes'
import { useToast } from '@/contexts/ToastContext'

const schema = z.object({
  jiraDomain: z.string().min(1, 'Domínio obrigatório'),
  jiraEmail: z.string().email('E-mail inválido'),
  jiraToken: z.string().min(1, 'Token obrigatório'),
})

type FormData = z.infer<typeof schema>

export function Configuracoes() {
  const { configuracoes, salvar } = useConfiguracoes()
  const { toast } = useToast()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  useEffect(() => {
    if (configuracoes) {
      reset({
        jiraDomain: configuracoes.jiraDomain,
        jiraEmail: configuracoes.jiraEmail,
        jiraToken: configuracoes.jiraToken,
      })
    }
  }, [configuracoes, reset])

  async function onSubmit(data: FormData) {
    await salvar(data)
    toast({ title: 'Configurações salvas', variant: 'success' })
    reset(data)
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl font-bold text-foreground mb-1">Configurações</h1>
        <p className="text-muted-foreground mb-8">Gerencie as integrações da aplicação.</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card-surface"
      >
        {/* Section header */}
        <div className="px-6 py-5 border-b border-border flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center">
            <DownloadSimple className="h-5 w-5 text-blue-500" weight="bold" />
          </div>
          <div>
            <h2 className="font-display font-semibold text-foreground">Jira Cloud</h2>
            <p className="text-xs text-muted-foreground">Credenciais para importação de suítes</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="px-6 py-5 flex flex-col gap-5">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cfg-domain">Domínio Jira</Label>
            <div className="flex items-center gap-0">
              <span className="h-9 px-3 border border-r-0 border-border rounded-l-md bg-surface-alt text-sm text-muted-foreground flex items-center">
                https://
              </span>
              <Input
                id="cfg-domain"
                placeholder="minha-empresa"
                className="rounded-l-none font-mono"
                {...register('jiraDomain')}
              />
              <span className="h-9 px-3 border border-l-0 border-border rounded-r-md bg-surface-alt text-sm text-muted-foreground flex items-center">
                .atlassian.net
              </span>
            </div>
            {errors.jiraDomain && (
              <p className="text-xs text-red-500">{errors.jiraDomain.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cfg-email">E-mail da conta Jira</Label>
            <Input
              id="cfg-email"
              type="email"
              placeholder="voce@empresa.com"
              {...register('jiraEmail')}
            />
            {errors.jiraEmail && (
              <p className="text-xs text-red-500">{errors.jiraEmail.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cfg-token">API Token</Label>
            <Input
              id="cfg-token"
              type="password"
              placeholder="••••••••••••••••••••"
              className="font-mono"
              {...register('jiraToken')}
            />
            {errors.jiraToken && (
              <p className="text-xs text-red-500">{errors.jiraToken.message}</p>
            )}
          </div>

          <div className="flex items-start gap-2 bg-secondary-subtle border border-teal-200 rounded-lg px-4 py-3">
            <Info className="h-4 w-4 text-secondary flex-shrink-0 mt-0.5" />
            <p className="text-xs text-secondary leading-relaxed">
              O API Token pode ser gerado em{' '}
              <strong>id.atlassian.com → Segurança → Criar e gerenciar tokens de API</strong>.
              Suas credenciais são armazenadas apenas localmente.
            </p>
          </div>

          <Separator />

          <div className="flex justify-end">
            <Button type="submit" disabled={isSubmitting || !isDirty}>
              <FloppyDisk className="h-4 w-4" />
              {isSubmitting ? 'Salvando...' : 'Salvar configurações'}
            </Button>
          </div>
        </form>
      </motion.div>
    </div>
  )
}
