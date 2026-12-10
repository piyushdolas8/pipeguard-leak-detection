import { SpectrumChart } from '@/components/charts/spectrum-chart'
import { ConditionBadge } from '@/components/common/status-badge'
import { analyzeFrame } from '@/lib/signal-processing'
import { conditionInfo, simulatedClassifierScores } from '@/lib/simulated/demo-data'
import { generateSimulatedFrame } from '@/lib/simulated/generator'
import type { LeakCondition } from '@/lib/types'

export function ConditionCard({ condition }: { condition: LeakCondition }) {
  const info = conditionInfo[condition]
  const analysis = analyzeFrame(generateSimulatedFrame(condition, 3))
  const scores = simulatedClassifierScores[condition]

  return (
    <article className="flex flex-col rounded-lg border bg-card">
      <header className="flex items-center justify-between border-b px-5 py-3">
        <h2 className="text-sm font-semibold">{info.label}</h2>
        <ConditionBadge condition={condition} />
      </header>

      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-col gap-1 text-sm leading-relaxed">
          <p>{info.description}</p>
          <p className="text-muted-foreground">{info.signature}</p>
        </div>

        <SpectrumChart data={analysis.spectrum} height={150} />

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-md bg-muted px-3 py-2">
            <dt className="text-xs text-muted-foreground">RMS</dt>
            <dd className="font-mono font-medium">{analysis.rms.toFixed(4)}</dd>
          </div>
          <div className="rounded-md bg-muted px-3 py-2">
            <dt className="text-xs text-muted-foreground">Dominant freq.</dt>
            <dd className="font-mono font-medium">{analysis.dominantFrequency} Hz</dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Placeholder classifier output
          </p>
          {(Object.keys(scores) as LeakCondition[]).map((label) => (
            <div key={label} className="flex items-center gap-3 text-xs">
              <span className="w-20 shrink-0">{conditionInfo[label].label}</span>
              <div
                className="h-2 flex-1 rounded-full bg-muted"
                role="meter"
                aria-label={`${conditionInfo[label].label} score`}
                aria-valuenow={scores[label]}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-2 rounded-full bg-primary" style={{ width: `${scores[label]}%` }} />
              </div>
              <span className="w-9 text-right font-mono">{scores[label]}%</span>
            </div>
          ))}
        </div>
      </div>
    </article>
  )
}
