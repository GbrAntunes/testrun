import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, CalendarBlank, ArrowsClockwise } from '@phosphor-icons/react'
import { SuiteStatusBadge } from '@/components/shared/StatusBadge'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/utils'
import type { Suite } from '@/types'

interface SuiteCardProps {
  suite: Suite
  index?: number
}

export function SuiteCard({ suite, index = 0 }: SuiteCardProps) {
  const navigate = useNavigate()

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="card-surface p-5 flex flex-col gap-3 hover:border-border-strong transition-colors duration-150 cursor-pointer group"
      onClick={() => navigate(`/suites/${suite.id}`)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {suite.jiraKey && (
              <span className="font-mono text-xs text-secondary bg-secondary-subtle px-1.5 py-0.5 rounded border border-teal-200">
                {suite.jiraKey}
              </span>
            )}
            <SuiteStatusBadge status={suite.status} />
          </div>
          <h3 className="font-display font-semibold text-foreground truncate">{suite.nome}</h3>
          {suite.descricao && (
            <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{suite.descricao}</p>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/suites/${suite.id}`)
          }}
        >
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex items-center gap-4 text-xs text-muted-foreground pt-1 border-t border-border">
        <span className="flex items-center gap-1">
          <CalendarBlank className="h-3.5 w-3.5" />
          Criado em {formatDate(suite.criadoEm)}
        </span>
        <span className="flex items-center gap-1">
          <ArrowsClockwise className="h-3.5 w-3.5" />
          Atualizado {formatDate(suite.atualizadoEm)}
        </span>
        {suite.jiraLink && (
          <a
            href={suite.jiraLink}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto text-secondary hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            Ver no Jira →
          </a>
        )}
      </div>
    </motion.div>
  )
}
