import {
  CheckCircle,
  XCircle,
  Clock,
  Prohibit,
  Circle,
  HourglassSimple,
  CheckSquare,
  PauseCircle,
} from '@phosphor-icons/react'
import { Badge } from '@/components/ui/badge'
import type { CasoStatus, SuiteStatus } from '@/types'
import { CASO_STATUS_LABEL, SUITE_STATUS_LABEL } from '@/lib/utils'

const CASO_CONFIG: Record<CasoStatus, { variant: 'passed' | 'failed' | 'progress' | 'blocked' | 'default'; Icon: React.ElementType }> = {
  passou: { variant: 'passed', Icon: CheckCircle },
  falhou: { variant: 'failed', Icon: XCircle },
  em_progresso: { variant: 'progress', Icon: Clock },
  bloqueado: { variant: 'blocked', Icon: Prohibit },
  nao_executado: { variant: 'default', Icon: Circle },
}

const SUITE_CONFIG: Record<SuiteStatus, { variant: 'waiting' | 'progress' | 'finished' | 'blocked'; Icon: React.ElementType }> = {
  em_espera: { variant: 'waiting', Icon: HourglassSimple },
  em_execucao: { variant: 'progress', Icon: Clock },
  pausada: { variant: 'blocked', Icon: PauseCircle },
  finalizada: { variant: 'finished', Icon: CheckSquare },
}

interface CasoStatusBadgeProps {
  status: CasoStatus
  size?: 'sm' | 'default'
}

export function CasoStatusBadge({ status, size = 'default' }: CasoStatusBadgeProps) {
  const config = CASO_CONFIG[status]
  return (
    <Badge variant={config.variant} className={size === 'sm' ? 'text-[11px] px-2 py-0' : ''}>
      <config.Icon weight="fill" className="h-3 w-3" />
      {CASO_STATUS_LABEL[status]}
    </Badge>
  )
}

interface SuiteStatusBadgeProps {
  status: SuiteStatus
}

export function SuiteStatusBadge({ status }: SuiteStatusBadgeProps) {
  const config = SUITE_CONFIG[status]
  return (
    <Badge variant={config.variant}>
      <config.Icon weight="fill" className="h-3 w-3" />
      {SUITE_STATUS_LABEL[status]}
    </Badge>
  )
}
