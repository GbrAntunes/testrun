import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  Plus,
  Play,
  TestTube,
  ArrowSquareOut,
  Trash,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { SuiteStatusBadge, CasoStatusBadge } from '@/components/shared/StatusBadge'
import { TestCaseForm } from '@/components/casos-de-teste/TestCaseForm'
import { ExecucaoForm } from '@/components/execucoes/ExecucaoForm'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { EmptyState } from '@/components/shared/EmptyState'
import { useSuites } from '@/hooks/useSuites'
import { useCasosDeTeste } from '@/hooks/useCasosDeTeste'
import { useExecucoes } from '@/hooks/useExecucoes'
import { useToast } from '@/contexts/ToastContext'
import { formatDate } from '@/lib/utils'
import type { CasoDeTeste } from '@/types'

export function SuiteDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()

  const { suites, atualizarStatus, excluir: excluirSuite } = useSuites()
  const suite = suites.find((s) => s.id === id)

  const { casos, loading: loadingCasos, criar: criarCaso, excluir: excluirCaso } = useCasosDeTeste(id!)
  const { execucoes, criar: criarExecucao } = useExecucoes(id)

  const [testCaseFormOpen, setTestCaseFormOpen] = useState(false)
  const [execucaoFormOpen, setExecucaoFormOpen] = useState(false)
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; casoId?: string }>({ open: false })
  const [deletingSuite, setDeletingSuite] = useState(false)
  const [deleteSuiteDialog, setDeleteSuiteDialog] = useState(false)

  if (!suite) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Suíte não encontrada.</p>
        <Button variant="ghost" onClick={() => navigate('/suites')} className="mt-3">
          Voltar
        </Button>
      </div>
    )
  }

  const execucaoAtiva = execucoes.find((e) => e.status === 'em_execucao')

  async function handleNovaExecucao(dados: {
    responsavel: string
    sprint: string
    versaoSistema: string
    descricaoFuncionalidade: string
    dataInicio: string
  }) {
    const exec = await criarExecucao({ suiteId: suite!.id, ...dados })
    await atualizarStatus(suite!.id, 'em_execucao')
    toast({ title: 'Execução iniciada', variant: 'success' })
    navigate(`/suites/${suite!.id}/execucoes/${exec.id}`)
  }

  async function handleExcluirCaso() {
    if (!deleteDialog.casoId) return
    await excluirCaso(deleteDialog.casoId)
    setDeleteDialog({ open: false })
    toast({ title: 'Caso de teste excluído' })
  }

  async function handleExcluirSuite() {
    if (!suite) return
    setDeletingSuite(true)
    await excluirSuite(suite.id)
    navigate('/suites')
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Back + header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <button
          onClick={() => navigate('/suites')}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Suítes de Teste
        </button>

        <div className="card-surface p-6 mb-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                {suite.jiraKey && (
                  <span className="font-mono text-xs text-secondary bg-secondary-subtle px-2 py-1 rounded border border-teal-200">
                    {suite.jiraKey}
                  </span>
                )}
                <SuiteStatusBadge status={suite.status} />
              </div>
              <h1 className="font-display text-2xl font-bold text-foreground">{suite.nome}</h1>
              {suite.descricao && (
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{suite.descricao}</p>
              )}
              <div className="flex items-center gap-4 mt-3 text-xs text-muted-foreground">
                <span>Criado em {formatDate(suite.criadoEm)}</span>
                <span>{casos.length} caso(s)</span>
                <span>{execucoes.length} execução(ões)</span>
                {suite.jiraLink && (
                  <a
                    href={suite.jiraLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-secondary hover:underline"
                  >
                    <ArrowSquareOut className="h-3 w-3" />
                    Ver no Jira
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              {execucaoAtiva ? (
                <Button
                  onClick={() => navigate(`/suites/${suite.id}/execucoes/${execucaoAtiva.id}`)}
                >
                  <Play className="h-4 w-4" weight="fill" />
                  Continuar execução
                </Button>
              ) : (
                <Button onClick={() => setExecucaoFormOpen(true)} disabled={casos.length === 0}>
                  <Play className="h-4 w-4" weight="fill" />
                  Nova execução
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                className="text-red-500 hover:text-red-600 hover:bg-red-50"
                onClick={() => setDeleteSuiteDialog(true)}
              >
                <Trash className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Executions list */}
      {execucoes.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card-surface mb-6"
        >
          <div className="px-5 py-4 border-b border-border">
            <h2 className="font-display font-semibold text-foreground">Execuções</h2>
          </div>
          <div className="divide-y divide-border">
            {execucoes.map((exec) => (
              <div
                key={exec.id}
                className="flex items-center gap-4 px-5 py-3 hover:bg-surface-alt cursor-pointer transition-colors"
                onClick={() => navigate(`/suites/${suite.id}/execucoes/${exec.id}`)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{exec.sprint}</span>
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="font-mono text-xs text-secondary">{exec.versaoSistema}</span>
                    <span className="text-xs text-muted-foreground">·</span>
                    <span className="text-xs text-muted-foreground">{exec.responsavel}</span>
                  </div>
                  <p className="text-sm text-foreground truncate">{exec.descricaoFuncionalidade}</p>
                </div>
                <span
                  className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                    exec.status === 'em_execucao'
                      ? 'bg-status-progress-bg text-status-progress'
                      : 'bg-status-finished-bg text-status-finished'
                  }`}
                >
                  {exec.status === 'em_execucao' ? 'Em execução' : 'Finalizada'}
                </span>
                <span className="text-xs text-muted-foreground">{formatDate(exec.dataInicio)}</span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Test cases */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="card-surface"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-display font-semibold text-foreground">
            Casos de Teste
            {casos.length > 0 && (
              <span className="ml-2 text-sm font-normal text-muted-foreground">({casos.length})</span>
            )}
          </h2>
          <Button size="sm" variant="outline" onClick={() => setTestCaseFormOpen(true)}>
            <Plus className="h-4 w-4" />
            Adicionar caso
          </Button>
        </div>

        {loadingCasos ? (
          <div className="py-12 text-center text-sm text-muted-foreground">Carregando...</div>
        ) : casos.length === 0 ? (
          <EmptyState
            icon={TestTube}
            title="Nenhum caso de teste"
            description="Adicione casos manualmente ou importe do Jira na criação da suíte."
            action={{ label: 'Adicionar caso', onClick: () => setTestCaseFormOpen(true) }}
          />
        ) : (
          <div className="divide-y divide-border">
            {casos.map((caso: CasoDeTeste, i) => (
              <div key={caso.id} className="flex items-center gap-4 px-5 py-3.5 group hover:bg-surface-alt">
                <span className="font-mono text-xs text-muted-foreground w-6 flex-shrink-0">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    {caso.jiraKey && (
                      <span className="font-mono text-xs text-secondary">{caso.jiraKey}</span>
                    )}
                    <span className="text-sm font-medium text-foreground truncate">{caso.nome}</span>
                  </div>
                  {caso.descricao && (
                    <p className="text-xs text-muted-foreground truncate mt-0.5">{caso.descricao}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <CasoStatusBadge status={caso.status} size="sm" />
                  {caso.jiraLink && (
                    <a
                      href={caso.jiraLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <ArrowSquareOut className="h-3.5 w-3.5 text-muted-foreground hover:text-secondary" />
                    </a>
                  )}
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-red-400 hover:text-red-500 hover:bg-red-50"
                    onClick={() => setDeleteDialog({ open: true, casoId: caso.id })}
                  >
                    <Trash className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>

      <TestCaseForm
        open={testCaseFormOpen}
        onOpenChange={setTestCaseFormOpen}
        onSubmit={async (dados) => {
          await criarCaso(dados)
          toast({ title: 'Caso de teste adicionado', variant: 'success' })
        }}
      />

      <ExecucaoForm
        open={execucaoFormOpen}
        onOpenChange={setExecucaoFormOpen}
        suite={suite}
        onSubmit={handleNovaExecucao}
      />

      <ConfirmDialog
        open={deleteDialog.open}
        onOpenChange={(open) => setDeleteDialog({ open })}
        title="Excluir caso de teste"
        description="Esta ação não pode ser desfeita. O caso de teste será removido permanentemente."
        confirmLabel="Excluir"
        onConfirm={handleExcluirCaso}
      />

      <ConfirmDialog
        open={deleteSuiteDialog}
        onOpenChange={setDeleteSuiteDialog}
        title="Excluir suíte de teste"
        description="Esta ação não pode ser desfeita. A suíte e todos os seus dados serão removidos."
        confirmLabel="Excluir suíte"
        onConfirm={handleExcluirSuite}
        loading={deletingSuite}
      />
    </div>
  )
}
