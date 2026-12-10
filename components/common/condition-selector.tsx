'use client'

import { conditionInfo } from '@/lib/simulated/demo-data'
import type { LeakCondition } from '@/lib/types'
import { cn } from '@/lib/utils'

const CONDITIONS: LeakCondition[] = ['normal', 'small-leak', 'major-leak']

interface ConditionSelectorProps {
  value: LeakCondition
  onChange: (condition: LeakCondition) => void
  label?: string
}

export function ConditionSelector({ value, onChange, label = 'Simulated condition' }: ConditionSelectorProps) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-md border bg-muted p-0.5">
      {CONDITIONS.map((condition) => {
        const selected = condition === value
        return (
          <button
            key={condition}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(condition)}
            className={cn(
              'rounded px-3 py-1.5 text-xs font-medium transition-colors',
              selected ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {conditionInfo[condition].label}
          </button>
        )
      })}
    </div>
  )
}
