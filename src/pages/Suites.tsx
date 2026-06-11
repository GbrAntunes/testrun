import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, DownloadSimple, ClipboardText, MagnifyingGlass } from '@phosphor-icons/react'
import { SuiteCard } from '@/components/suites/SuiteCard'
import { SuiteForm } from '@/components/suites/SuiteForm'
import { ImportJiraModal } from '@/components/suites/ImportJiraModal'
import { EmptyState } from '@/components/shared/EmptyState'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useSuites } from '@/hooks/useSuites'
import { useToast } from '@/contexts/ToastContext'
import { extrairTextoDescricao } from '@/services/jira'
import type { JiraTestSuite } from '@/types'
import { api } from '@/services/api'
import { generateId } from '@/lib/utils'
import type { CasoDeTeste } from '@/types'

export function Suites() {
  const { suites, loading, criar } = useSuites()
  const { toast } = useToast()
  const [suiteFormOpen, setSuiteFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [busca, setBusca] = useState('')

  const suitesFiltradas = suites.filter((s) =>
    s.nome.toLowerCase().includes(busca.toLowerCase()),
  )

  async function handleImport(result: { suite: JiraTestSuite; casos: JiraTestSuite[] }) {
    const jiraDomain = result.suite.key.split('-')[0]
    const suiteLink = `https://${jiraDomain}.atlassian.net/browse/${result.suite.key}`

    const novaSuite = await criar({
      nome: result.suite.fields.summary,
      descricao: extrairTextoDescricao(result.suite.fields.description),
      jiraKey: result.suite.key,
      jiraLink: suiteLink,
    })

    const casos: Omit<CasoDeTeste, 'id'>[] = result.casos.map((caso, i) => ({
      suiteId: novaSuite.id,
      jiraKey: caso.key,
      jiraLink: `https://${jiraDomain}.atlassian.net/browse/${caso.key}`,
      nome: caso.fields.summary,
      descricao: extrairTextoDescricao(caso.fields.description),
      status: 'nao_executado' as const,
      ordem: i + 1,
    }))

    for (const caso of casos) {
      await api.post('/casos_de_teste', { ...caso, id: generateId() })
    }

    toast({
      title: 'Suíte importada com sucesso',
      description: `${result.casos.length} caso(s) de teste importados.`,
      variant: 'success',
    })
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Suítes de Teste</h1>
          <p className="text-muted-foreground mt-1">{suites.length} suíte(s) cadastrada(s)</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <DownloadSimple className="h-4 w-4" />
            Importar do Jira
          </Button>
          <Button onClick={() => setSuiteFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Nova suíte
          </Button>
        </div>
      </motion.div>

      {suites.length > 0 && (
        <div className="relative mb-5">
          <MagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar suíte..."
            className="pl-9"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
      )}

      {loading ? (
        <div className="text-center py-16 text-muted-foreground text-sm">Carregando...</div>
      ) : suitesFiltradas.length === 0 ? (
        <EmptyState
          icon={ClipboardText}
          title="Nenhuma suíte encontrada"
          description={
            busca
              ? 'Tente ajustar o termo de busca.'
              : 'Crie sua primeira suíte de teste ou importe do Jira.'
          }
          action={
            busca
              ? undefined
              : { label: 'Nova suíte', onClick: () => setSuiteFormOpen(true) }
          }
        />
      ) : (
        <div className="flex flex-col gap-3">
          {suitesFiltradas.map((suite, i) => (
            <SuiteCard key={suite.id} suite={suite} index={i} />
          ))}
        </div>
      )}

      <SuiteForm
        open={suiteFormOpen}
        onOpenChange={setSuiteFormOpen}
        onSubmit={async (dados) => {
          await criar(dados)
          toast({ title: 'Suíte criada com sucesso', variant: 'success' })
        }}
      />

      <ImportJiraModal
        open={importOpen}
        onOpenChange={setImportOpen}
        onImport={handleImport}
      />
    </div>
  )
}
