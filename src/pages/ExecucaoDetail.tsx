import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Clock,
  Prohibit,
  Bug,
  Lightning,
  ArrowSquareOut,
  FileXls,
  FilePdf,
  FlagCheckered,
  Plus,
} from '@phosphor-icons/react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { CasoStatusBadge } from '@/components/shared/StatusBadge'
import { BugForm } from '@/components/casos-de-teste/BugForm'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useSuites } from '@/hooks/useSuites'
import { useCasosDeTeste } from '@/hooks/useCasosDeTeste'
import { useExecucoes } from '@/hooks/useExecucoes'
import { useResultados } from '@/hooks/useResultados'
import { useBugs } from '@/hooks/useBugs'
import { useToast } from '@/contexts/ToastContext'
import { exportarXLSX, exportarPDF } from '@/services/export'
import { formatDate, formatDuration, calcularTaxaSucesso } from '@/lib/utils'
import type { CasoStatus, CasoDeTeste } from '@/types'
import { api } from '@/services/api'

const RESULTADO_OPTIONS: { status: CasoStatus; label: string; Icon: React.ElementType; color: string }[] = [
  { status: 'passou', label: 'Passou', Icon: CheckCircle, color: 'text-status-passed hover:bg-status-passed-bg' },
  { status: 'falhou', label: 'Falhou', Icon: XCircle, color: 'text-status-failed hover:bg-status-failed-bg' },
  { status: 'em_progresso', label: 'Em progresso', Icon: Clock, color: 'text-status-progress hover:bg-status-progress-bg' },
  { status: 'bloqueado', label: 'Bloqueado', Icon: Prohibit, color: 'text-status-blocked hover:bg-status-blocked-bg' },
]

interface CasoRowProps {
  caso: CasoDeTeste
  index: number
  execucaoId: string
  execucaoStatus: 'em_execucao' | 'finalizada'
}

function CasoRow({ caso, index, execucaoId, execucaoStatus }: CasoRowProps) {
  const { resultados, registrar } = useResultados(execucaoId)
  const { bugs, criar: criarBug, excluir: excluirBug } = useBugs(caso.id)
  const [obs, setObs] = useState('')
  const [editingObs, setEditingObs] = useState(false)
  const [bugFormOpen, setBugFormOpen] = useState(false)

  const resultado = resultados.find((r) => r.casoDeTesteId === caso.id)
  const isReadOnly = execucaoStatus === 'finalizada'

  async function handleResultado(status: CasoStatus) {
    if (isReadOnly) return
    await registrar(caso.id, status, obs || resultado?.observacoes)
  }

  async function handleSalvarObs() {
    if (resultado) {
      await registrar(caso.id, resultado.resultado, obs)
    }
    setEditingObs(false)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.04 }}
      className="border border-border rounded-lg overflow-hidden mb-3"
    >
      <div className="flex items-center gap-4 px-4 py-3.5 bg-surface">
        <span className="font-mono text-xs text-muted-foreground w-5 flex-shrink-0">{index + 1}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {caso.jiraKey && (
              <span className="font-mono text-xs text-secondary">{caso.jiraKey}</span>
            )}
            <span className="text-sm font-medium text-foreground truncate">{caso.nome}</span>
            {caso.jiraLink && (
              <a href={caso.jiraLink} target="_blank" rel="noopener noreferrer">
                <ArrowSquareOut className="h-3.5 w-3.5 text-muted-foreground hover:text-secondary" />
              </a>
            )}
          </div>
          {caso.descricao && (
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{caso.descricao}</p>
          )}
        </div>

        {/* Status atual */}
        <div className="flex-shrink-0">
          {resultado ? (
            <CasoStatusBadge status={resultado.resultado} size="sm" />
          ) : (
            <CasoStatusBadge status="nao_executado" size="sm" />
          )}
        </div>

        {/* Ações de resultado */}
        {!isReadOnly && (
          <div className="flex items-center gap-1 flex-shrink-0">
            {RESULTADO_OPTIONS.map(({ status, label, Icon, color }) => (
              <button
                key={status}
                title={label}
                onClick={() => handleResultado(status)}
                className={`p-1.5 rounded-md transition-colors ${color} ${
                  resultado?.resultado === status ? 'opacity-100 bg-opacity-20' : 'opacity-40 hover:opacity-100'
                }`}
              >
                <Icon className="h-4 w-4" weight={resultado?.resultado === status ? 'fill' : 'regular'} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Observações e bugs */}
      <div className="bg-surface-alt border-t border-border px-4 py-3 flex flex-col gap-2">
        {/* Obs */}
        <div className="flex items-start gap-2">
          <span className="text-[11px] text-muted-foreground uppercase tracking-wide mt-0.5 w-20 flex-shrink-0">
            Observações
          </span>
          {editingObs && !isReadOnly ? (
            <div className="flex-1 flex gap-2">
              <Textarea
                rows={2}
                value={obs}
                onChange={(e) => setObs(e.target.value)}
                placeholder="Adicionar observação..."
                className="text-xs"
                autoFocus
              />
              <div className="flex flex-col gap-1">
                <Button size="sm" onClick={handleSalvarObs}>Salvar</Button>
                <Button size="sm" variant="ghost" onClick={() => setEditingObs(false)}>Cancelar</Button>
              </div>
            </div>
          ) : (
            <div
              className="flex-1 min-h-[24px] cursor-pointer"
              onClick={() => !isReadOnly && setEditingObs(true)}
            >
              {resultado?.observacoes ? (
                <p className="text-xs text-foreground">{resultado.observacoes}</p>
              ) : (
                !isReadOnly && (
                  <p className="text-xs text-muted-foreground italic">Clique para adicionar observação...</p>
                )
              )}
            </div>
          )}
        </div>

        {/* Bugs */}
        <div className="flex items-start gap-2">
          <span className="text-[11px] text-muted-foreground uppercase tracking-wide mt-0.5 w-20 flex-shrink-0">
            Bugs / Mel.
          </span>
          <div className="flex-1 flex flex-wrap gap-1.5">
            {bugs.map((bug) => (
              <div
                key={bug.id}
                className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full border ${
                  bug.tipo === 'bug'
                    ? 'bg-status-failed-bg border-status-failed-border text-status-failed'
                    : 'bg-status-waiting-bg border-status-waiting-border text-status-waiting'
                }`}
              >
                {bug.tipo === 'bug' ? <Bug className="h-3 w-3" /> : <Lightning className="h-3 w-3" />}
                <a href={bug.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {bug.titulo}
                </a>
                {!isReadOnly && (
                  <button onClick={() => excluirBug(bug.id)} className="ml-0.5 opacity-60 hover:opacity-100">
                    ×
                  </button>
                )}
              </div>
            ))}
            {!isReadOnly && (
              <button
                onClick={() => setBugFormOpen(true)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground border border-dashed border-border rounded-full px-2 py-0.5 transition-colors"
              >
                <Plus className="h-3 w-3" />
                Adicionar
              </button>
            )}
          </div>
        </div>
      </div>

      <BugForm
        open={bugFormOpen}
        onOpenChange={setBugFormOpen}
        casoNome={caso.nome}
        onSubmit={async (dados) => {
          await criarBug({ ...dados, execucaoId })
        }}
      />
    </motion.div>
  )
}

export function ExecucaoDetail() {
  const { id: suiteId, execId } = useParams<{ id: string; execId: string }>()
  const navigate = useNavigate()
  const { toast } = useToast()

  const { suites } = useSuites()
  const suite = suites.find((s) => s.id === suiteId)

  const { execucoes, finalizar } = useExecucoes(suiteId)
  const execucao = execucoes.find((e) => e.id === execId)

  const { casos, loading: loadingCasos } = useCasosDeTeste(suiteId!)
  const { resultados } = useResultados(execId!)
  const { bugs } = useBugs()

  const [finalizeDialog, setFinalizeDialog] = useState(false)
  const [finalizando, setFinalizando] = useState(false)
  const [exporting, setExporting] = useState(false)

  if (!suite || !execucao) {
    return (
      <div className="p-8 text-center">
        <p className="text-muted-foreground">Execução não encontrada.</p>
        <Button variant="ghost" onClick={() => navigate(`/suites/${suiteId}`)} className="mt-3">
          Voltar
        </Button>
      </div>
    )
  }

  const passou = resultados.filter((r) => r.resultado === 'passou').length
  const executados = resultados.filter((r) => r.resultado !== 'nao_executado').length
  const taxa = calcularTaxaSucesso(passou, executados)
  const isFinished = execucao.status === 'finalizada'

  async function handleFinalizar() {
    setFinalizando(true)
    const inicio = new Date(execucao!.dataInicio).getTime()
    const agora = Date.now()
    const duracaoMinutos = Math.round((agora - inicio) / 60000)
    await finalizar(execucao!.id, duracaoMinutos)
    setFinalizeDialog(false)
    setFinalizando(false)
    toast({ title: 'Execução finalizada com sucesso', variant: 'success' })
  }

  async function handleExportar(formato: 'xlsx' | 'pdf') {
    setExporting(true)
    try {
      const execBugs = await api.get<typeof bugs>('/bugs')
      const exportData = {
        suite: suite!,
        execucao: execucao!,
        casos,
        resultados,
        bugs: execBugs.filter((b) => casos.some((c) => c.id === b.casoDeTesteId)),
      }
      if (formato === 'xlsx') {
        await exportarXLSX(exportData)
      } else {
        exportarPDF(exportData)
      }
      toast({ title: `Relatório ${formato.toUpperCase()} exportado`, variant: 'success' })
    } catch {
      toast({ title: 'Erro ao exportar relatório', variant: 'destructive' })
    } finally {
      setExporting(false)
    }
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <button
          onClick={() => navigate(`/suites/${suiteId}`)}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-5 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {suite.nome}
        </button>

        <div className="card-surface p-6 mb-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span
                  className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${
                    isFinished
                      ? 'bg-status-finished-bg text-status-finished'
                      : 'bg-status-progress-bg text-status-progress'
                  }`}
                >
                  {isFinished ? 'Finalizada' : 'Em execução'}
                </span>
              </div>
              <h1 className="font-display text-xl font-bold text-foreground mb-3">
                {execucao.descricaoFuncionalidade}
              </h1>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { label: 'Sprint', value: execucao.sprint },
                  { label: 'Versão', value: execucao.versaoSistema },
                  { label: 'Responsável', value: execucao.responsavel },
                  { label: 'Início', value: formatDate(execucao.dataInicio) },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{label}</p>
                    <p className="text-sm font-medium font-mono text-foreground">{value}</p>
                  </div>
                ))}
              </div>

              {isFinished && execucao.duracaoMinutos && (
                <div className="mt-3 flex items-center gap-4 text-xs text-muted-foreground">
                  <span>Duração: <strong className="font-mono text-foreground">{formatDuration(execucao.duracaoMinutos)}</strong></span>
                  <span>Fim: <strong className="font-mono text-foreground">{formatDate(execucao.dataFim!)}</strong></span>
                  <span>Taxa de sucesso: <strong className="font-mono text-foreground">{taxa}%</strong></span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2 flex-shrink-0">
              {isFinished ? (
                <>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleExportar('xlsx')}
                    disabled={exporting}
                  >
                    <FileXls className="h-4 w-4" />
                    Exportar XLSX
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleExportar('pdf')}
                    disabled={exporting}
                  >
                    <FilePdf className="h-4 w-4" />
                    Exportar PDF
                  </Button>
                </>
              ) : (
                <Button
                  onClick={() => setFinalizeDialog(true)}
                  className="bg-status-finished text-white hover:opacity-90"
                >
                  <FlagCheckered className="h-4 w-4" weight="fill" />
                  Finalizar execução
                </Button>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Progress bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="card-surface p-4 mb-6"
      >
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <span>{executados} de {casos.length} caso(s) executados</span>
          <span className="font-mono font-medium text-foreground">{taxa}% de sucesso</span>
        </div>
        <div className="h-2 bg-surface-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-primary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${casos.length > 0 ? (executados / casos.length) * 100 : 0}%` }}
            transition={{ duration: 0.8, delay: 0.3, ease: 'easeOut' }}
          />
        </div>
      </motion.div>

      {/* Cases */}
      <div>
        <h2 className="font-display font-semibold text-foreground mb-4">
          Casos de Teste ({casos.length})
        </h2>
        {loadingCasos ? (
          <div className="text-center py-12 text-sm text-muted-foreground">Carregando...</div>
        ) : (
          casos.map((caso, i) => (
            <CasoRow
              key={caso.id}
              caso={caso}
              index={i}
              execucaoId={execId!}
              execucaoStatus={execucao.status}
            />
          ))
        )}
      </div>

      <ConfirmDialog
        open={finalizeDialog}
        onOpenChange={setFinalizeDialog}
        title="Finalizar execução"
        description="A execução será marcada como finalizada e os botões de exportação serão liberados. Você não poderá mais alterar os resultados."
        confirmLabel="Finalizar"
        onConfirm={handleFinalizar}
        loading={finalizando}
      />
    </div>
  )
}
