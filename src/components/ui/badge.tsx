import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium border transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-surface-alt text-foreground border-border',
        primary: 'bg-primary-subtle text-primary border-orange-200',
        secondary: 'bg-secondary-subtle text-secondary border-teal-200',
        passed: 'bg-status-passed-bg text-status-passed border-status-passed-border',
        failed: 'bg-status-failed-bg text-status-failed border-status-failed-border',
        progress: 'bg-status-progress-bg text-status-progress border-status-progress-border',
        blocked: 'bg-status-blocked-bg text-status-blocked border-status-blocked-border',
        waiting: 'bg-status-waiting-bg text-status-waiting border-status-waiting-border',
        finished: 'bg-status-finished-bg text-status-finished border-status-finished-border',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
