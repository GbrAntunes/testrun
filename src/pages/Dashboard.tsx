import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ClipboardText,
  CheckCircle,
  XCircle,
  Prohibit,
  Clock,
  Circle,
  Rocket,
  Tag,
  Hash,
} from '@phosphor-icons/react'
import { BigNumberCard } from '@/components/dashboard/BigNumberCard'
import { ProgressRing } from '@/components/dashboard/ProgressRing'
import { SuiteStatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { api } from '@/services/api'
import { calcularTaxaSucesso, formatDate } from '@/lib/utils'
import type { Suite, Execucao, Resultado, CasoDeTeste } from '@/types'

interface DashboardData {
  suites: Suite[]
  execucoes: Execucao[]
  resultados: Resultado[]
  casos: CasoDeTeste[]
}

export function Dashboard() {
  const navigate = useNavigate()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      api.get<Suite[]>('/suites?_sort=atualizadoEm&_order=desc'),
      api.get<Execucao[]>('/execucoes?_sort=criadoEm&_order=desc'),
      api.get<Resultado[]>('/resultados'),
      api.get<CasoDeTeste[]>('/casos_de_teste'),
    ])
      .then(([suites, execucoes, resultados, casos]) => {
        setData({ suites, execucoes, resultados, casos })
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-screen">
        <div className="text-muted-foreground text-sm">Carregando...</div>
      </div>
    )
  }

  const totalCasos = data?.casos.length ?? 0
  const totalResultados = data?.resultados ?? []
  const passou = totalResultados.filter((r) => r.resultado === 'passou').length
  const falhou = totalResultados.filter((r) => r.resultado === 'falhou').length
  const bloqueado = totalResultados.filter((r) => r.resultado === 'bloqueado').length
  const emProgresso = totalResultados.filter((r) => r.resultado === 'em_progresso').length
  const executados = passou + falhou + bloqueado
  const taxa = calcularTaxaSucesso(passou, executados)

  const execucaoAtiva = data?.execucoes.find((e) => e.status === 'em_execucao')
  const suiteAtiva = execucaoAtiva
    ? data?.suites.find((s) => s.id === execucaoAtiva.suiteId)
    : null
  const recentSuites = data?.suites.slice(0, 5) ?? []

  return (
    <div className="p-8 max-w-6xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="font-display text-3xl font-bold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Visão geral das execuções de teste</p>
      </motion.div>

      {/* Execution active banner */}
      {execucaoAtiva && suiteAtiva && (
        <motion.div
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-6 border-l-4 border-primary bg-primary-subtle rounded-r-lg px-5 py-4 flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wide mb-0.5">
              Execução em andamento
            </p>
            <p className="font-display font-semibold text-foreground">{suiteAtiva.nome}</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {execucaoAtiva.sprint} · {execucaoAtiva.versaoSistema} · {execucaoAtiva.responsavel}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/suites/${suiteAtiva.id}/execucoes/${execucaoAtiva.id}`)}
          >
            Continuar execução →
          </Button>
        </motion.div>
      )}

      {/* Big numbers grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-6">
        <BigNumberCard label="Total de casos" value={totalCasos} icon={ClipboardText} accent="teal" delay={0} />
        <BigNumberCard label="Passou" value={passou} icon={CheckCircle} accent="green" delay={0.05} />
        <BigNumberCard label="Falhou" value={falhou} icon={XCircle} accent="red" delay={0.1} />
        <BigNumberCard label="Bloqueado" value={bloqueado} icon={Prohibit} accent="slate" delay={0.15} />
        <BigNumberCard label="Em progresso" value={emProgresso} icon={Clock} accent="amber" delay={0.2} />
        <BigNumberCard label="Não executado" value={totalCasos - executados - emProgresso} icon={Circle} accent="purple" delay={0.25} />
      </div>

      {/* Progress ring + Active execution info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="card-surface p-6 flex flex-col items-center justify-center gap-4"
        >
          <ProgressRing percentage={taxa} />
          <div className="text-center">
            <p className="font-display font-semibold text-foreground">Taxa de Sucesso</p>
            <p className="text-xs text-muted-foreground">
              {passou} passou de {executados} executados
            </p>
          </div>
        </motion.div>

        {execucaoAtiva ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="card-surface p-6 col-span-2 flex flex-col gap-4"
          >
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Execução Ativa
            </p>
            <div className="grid grid-cols-2 gap-y-3 gap-x-6">
              {[
                { Icon: Tag, label: 'Sprint', value: execucaoAtiva.sprint },
                { Icon: Hash, label: 'Versão', value: execucaoAtiva.versaoSistema },
                { Icon: Rocket, label: 'Responsável', value: execucaoAtiva.responsavel },
                { Icon: Clock, label: 'Início', value: formatDate(execucaoAtiva.dataInicio) },
              ].map(({ Icon, label, value }) => (
                <div key={label} className="flex items-start gap-2">
                  <Icon className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{label}</p>
                    <p className="text-sm font-medium text-foreground font-mono">{value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-border pt-3">
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide mb-1">
                Funcionalidade
              </p>
              <p className="text-sm text-foreground">{execucaoAtiva.descricaoFuncionalidade}</p>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            className="card-surface p-6 col-span-2 flex flex-col items-center justify-center gap-3 text-center"
          >
            <Rocket className="h-10 w-10 text-muted-foreground/40" weight="duotone" />
            <div>
              <p className="font-display font-semibold text-foreground">Nenhuma execução ativa</p>
              <p className="text-sm text-muted-foreground mt-1">
                Acesse uma suíte de teste para iniciar uma nova execução.
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate('/suites')}>
              Ver suítes
            </Button>
          </motion.div>
        )}
      </div>

      {/* Recent suites */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="card-surface"
      >
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="font-display font-semibold text-foreground">Suítes Recentes</h2>
          <Button variant="ghost" size="sm" onClick={() => navigate('/suites')}>
            Ver todas →
          </Button>
        </div>
        {recentSuites.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-muted-foreground">
            Nenhuma suíte criada ainda.
          </div>
        ) : (
          <div className="divide-y divide-border">
            {recentSuites.map((suite) => (
              <div
                key={suite.id}
                className="flex items-center gap-4 px-5 py-3.5 hover:bg-surface-alt cursor-pointer transition-colors"
                onClick={() => navigate(`/suites/${suite.id}`)}
              >
                {suite.jiraKey && (
                  <span className="font-mono text-xs text-secondary bg-secondary-subtle px-1.5 py-0.5 rounded border border-teal-200 flex-shrink-0">
                    {suite.jiraKey}
                  </span>
                )}
                <span className="font-medium text-sm text-foreground flex-1 truncate">{suite.nome}</span>
                <SuiteStatusBadge status={suite.status} />
                <span className="text-xs text-muted-foreground flex-shrink-0">{formatDate(suite.atualizadoEm)}</span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  )
}
