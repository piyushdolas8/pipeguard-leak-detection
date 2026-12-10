import { FlaskConical } from 'lucide-react'
import { SIMULATION_NOTICE } from '@/lib/simulated/demo-data'

export function SimulatedBadge() {
  return (
    <span className="inline-flex w-fit items-center gap-1.5 rounded border border-warning/40 bg-warning/10 px-2 py-1 text-xs font-medium text-warning">
      <FlaskConical className="size-3.5" aria-hidden="true" />
      Simulated data
    </span>
  )
}

export function SimulationNotice({ children }: { children?: React.ReactNode }) {
  return (
    <div role="note" className="flex gap-3 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm leading-relaxed">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
      <p>
        <span className="font-semibold">Demonstration mode. </span>
        {children ?? SIMULATION_NOTICE}
      </p>
    </div>
  )
}
