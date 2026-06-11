import { motion } from 'framer-motion'
import { type Icon } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

interface BigNumberCardProps {
  label: string
  value: string | number
  icon: Icon
  accent?: 'orange' | 'teal' | 'green' | 'red' | 'amber' | 'slate' | 'purple'
  delay?: number
  suffix?: string
}

const ACCENT_CLASSES: Record<NonNullable<BigNumberCardProps['accent']>, string> = {
  orange: 'text-primary bg-primary-subtle border-orange-200',
  teal: 'text-secondary bg-secondary-subtle border-teal-200',
  green: 'text-status-passed bg-status-passed-bg border-status-passed-border',
  red: 'text-status-failed bg-status-failed-bg border-status-failed-border',
  amber: 'text-status-progress bg-status-progress-bg border-status-progress-border',
  slate: 'text-status-blocked bg-status-blocked-bg border-status-blocked-border',
  purple: 'text-status-waiting bg-status-waiting-bg border-status-waiting-border',
}

export function BigNumberCard({
  label,
  value,
  icon: IconComponent,
  accent = 'teal',
  delay = 0,
  suffix,
}: BigNumberCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay, ease: 'easeOut' }}
      className="card-surface p-5 flex flex-col gap-3 hover:shadow-sm transition-shadow duration-200"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          {label}
        </span>
        <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center border', ACCENT_CLASSES[accent])}>
          <IconComponent className="h-4 w-4" weight="duotone" />
        </div>
      </div>
      <div className="flex items-end gap-1">
        <span className="stat-number text-foreground">{value}</span>
        {suffix && <span className="text-lg font-mono text-muted-foreground mb-0.5">{suffix}</span>}
      </div>
    </motion.div>
  )
}
