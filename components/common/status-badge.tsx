import { conditionInfo } from '@/lib/simulated/demo-data'
import type { LeakCondition, Severity } from '@/lib/types'
import { cn } from '@/lib/utils'

export type Tone = 'ok' | 'warning' | 'critical' | 'neutral'

const toneClasses: Record<Tone, string> = {
  ok: 'bg-accent text-accent-foreground',
  warning: 'bg-warning/15 text-warning',
  critical: 'bg-destructive/10 text-destructive',
  neutral: 'bg-muted text-muted-foreground',
}

export const conditionTone: Record<LeakCondition, Tone> = {
  normal: 'ok',
  'small-leak': 'warning',
  'major-leak': 'critical',
}

export const severityTone: Record<Severity, Tone> = {
  info: 'neutral',
  warning: 'warning',
  critical: 'critical',
}

export function StatusBadge({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <span className={cn('inline-flex w-fit items-center rounded px-2 py-0.5 text-xs font-medium', toneClasses[tone])}>
      {children}
    </span>
  )
}

export function ConditionBadge({ condition }: { condition: LeakCondition }) {
  return <StatusBadge tone={conditionTone[condition]}>{conditionInfo[condition].label}</StatusBadge>
}
